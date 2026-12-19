import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { randomBytes, randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const serverDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
let apiProcess
let apiOrigin
let temporaryDirectory
let serverOutput = ''

async function findAvailablePort() {
  const listener = createServer()
  await new Promise((resolve, reject) => {
    listener.once('error', reject)
    listener.listen(0, '127.0.0.1', resolve)
  })
  const { port } = listener.address()
  await new Promise((resolve, reject) => listener.close((error) => (error ? reject(error) : resolve())))
  return port
}

class ApiClient {
  cookie = ''
  csrfToken = ''

  async request(route, { method = 'GET', body } = {}) {
    const headers = {}
    if (this.cookie) headers.Cookie = this.cookie
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers['X-CSRF-Token'] = this.csrfToken

    const response = await fetch(`${apiOrigin}${route}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
    const setCookie = response.headers.get('set-cookie')
    if (setCookie) this.cookie = setCookie.split(';')[0]
    const payload = response.status === 204 ? null : await response.json()
    if (payload?.csrfToken) this.csrfToken = payload.csrfToken
    return { status: response.status, payload }
  }

  async createSession() {
    const result = await this.request('/api/auth/csrf')
    assert.equal(result.status, 200)
    this.csrfToken = result.payload.csrfToken
  }
}

before(async () => {
  temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), 'robo-room-api-test-'))
  const port = await findAvailablePort()
  apiOrigin = `http://127.0.0.1:${port}`
  apiProcess = spawn(process.execPath, ['--env-file-if-exists=.env', 'index.js'], {
    cwd: serverDirectory,
    env: {
      ...process.env,
      PORT: String(port),
      DB_PATH: path.join(temporaryDirectory, 'integration.sqlite'),
      SESSION_SECRET: randomBytes(48).toString('base64url'),
      NODE_ENV: 'test',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  apiProcess.stdout.setEncoding('utf8').on('data', (text) => { serverOutput += text })
  apiProcess.stderr.setEncoding('utf8').on('data', (text) => { serverOutput += text })

  const deadline = Date.now() + 15000
  let lastHealthError
  while (Date.now() < deadline) {
    if (apiProcess.exitCode !== null) {
      throw new Error(`API process exited before becoming ready.\n${serverOutput}`)
    }
    try {
      const response = await fetch(`${apiOrigin}/api/health`)
      if (response.ok) return
    } catch (error) {
      lastHealthError = error
    }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  throw new Error(`API did not become ready: ${lastHealthError}\n${serverOutput}`)
})

after(async () => {
  if (apiProcess && apiProcess.exitCode === null) {
    const exited = once(apiProcess, 'exit')
    apiProcess.kill()
    await exited
  }
  if (temporaryDirectory) {
    await rm(temporaryDirectory, { recursive: true, force: true })
  }
})

test('isolates accounts and persists orders, robots, and robot skill state', async () => {
  const first = new ApiClient()
  const second = new ApiClient()
  const suffix = randomUUID()
  const password = 'Test-Passphrase-2030!'

  assert.equal((await first.request('/api/me/robots')).status, 401)
  await first.createSession()
  const firstSignup = await first.request('/api/auth/signup', {
    method: 'POST',
    body: { displayName: 'First User', email: `first-${suffix}@example.test`, password },
  })
  assert.equal(firstSignup.status, 201)

  const checkoutBody = {
    idempotencyKey: randomUUID(),
    items: [
      { modelId: 'momo-pup-prime', quantity: 1 },
      { modelId: 'atlas-quad-basic', quantity: 1 },
    ],
  }
  const checkout = await first.request('/api/orders/mock-checkout', {
    method: 'POST',
    body: checkoutBody,
  })
  assert.equal(checkout.status, 201)
  assert.equal(checkout.payload.order.totalKrw, 2119000)
  const replay = await first.request('/api/orders/mock-checkout', {
    method: 'POST',
    body: checkoutBody,
  })
  assert.equal(replay.payload.order.id, checkout.payload.order.id)

  const robots = (await first.request('/api/me/robots')).payload.robots
  const premiumRobot = robots.find((robot) => robot.modelId === 'momo-pup-prime')
  const basicRobot = robots.find((robot) => robot.modelId === 'atlas-quad-basic')
  assert.ok(premiumRobot)
  assert.ok(basicRobot)

  const skillRoute = `/api/me/robots/${premiumRobot.id}/skills/hello-styles`
  assert.equal((await first.request(`${skillRoute}/purchase`, { method: 'POST', body: {} })).status, 201)
  assert.equal((await first.request(`${skillRoute}/purchase`, { method: 'POST', body: {} })).status, 409)
  assert.equal((await first.request(`${skillRoute}/install`, { method: 'POST', body: {} })).status, 200)
  assert.equal((await first.request(`${skillRoute}/run`, { method: 'POST', body: {} })).status, 409)
  assert.equal((await first.request(`${skillRoute}/activation`, {
    method: 'PATCH',
    body: { active: true },
  })).status, 200)
  const skillRun = await first.request(`${skillRoute}/run`, { method: 'POST', body: {} })
  assert.equal(skillRun.status, 200)
  assert.equal(skillRun.payload.simulatorOnly, true)
  assert.equal(skillRun.payload.message, '인사말 미리보기: 안녕, 오늘도 반가워!')

  const settings = await first.request(`${skillRoute}/settings`, {
    method: 'PUT',
    body: { greeting: 'Hello, robot!', ledColor: '#aabbcc' },
  })
  assert.equal(settings.status, 200)
  assert.equal(settings.payload.skill.settings.greeting, 'Hello, robot!')
  const customizedRun = await first.request(`${skillRoute}/run`, { method: 'POST', body: {} })
  assert.equal(customizedRun.payload.message, '인사말 미리보기: Hello, robot!')

  const paidSkill = await first.request(
    `/api/me/robots/${premiumRobot.id}/skills/color-moods/purchase`,
    { method: 'POST', body: {} },
  )
  assert.equal(paidSkill.status, 201)
  assert.ok(paidSkill.payload.orderId)
  assert.equal((await first.request(
    `/api/me/robots/${basicRobot.id}/skills/smart-voice/purchase`,
    { method: 'POST', body: {} },
  )).status, 409)

  await second.createSession()
  const secondSignup = await second.request('/api/auth/signup', {
    method: 'POST',
    body: { displayName: 'Second User', email: `second-${suffix}@example.test`, password },
  })
  assert.equal(secondSignup.status, 201)
  assert.equal((await second.request('/api/orders')).payload.orders.length, 0)
  assert.equal((await second.request('/api/me/robots')).payload.robots.length, 0)
  assert.equal((await second.request(`/api/me/robots/${premiumRobot.id}`)).status, 404)
  assert.equal((await second.request(`${skillRoute}/run`, { method: 'POST', body: {} })).status, 404)

  const ownedSkills = await first.request(`/api/me/robots/${premiumRobot.id}/skills`)
  assert.equal(ownedSkills.payload.skills.find((skill) => skill.id === 'hello-styles').status, 'active')
  assert.equal(ownedSkills.payload.skills.find((skill) => skill.id === 'color-moods').status, 'purchased')
  assert.equal((await first.request('/api/orders')).payload.orders.length, 2)
})
