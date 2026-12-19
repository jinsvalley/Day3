import { products, skills } from '../../src/data/catalog.js'

const now = () => new Date().toISOString()

export function seedCatalog(db) {
  const timestamp = now()
  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO robot_products
      (id, slug, name, category, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const insertModel = db.prepare(`
    INSERT OR IGNORE INTO robot_models
      (id, product_id, name, sku, tier, price_krw, stock, firmware_version, capabilities_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertCapability = db.prepare(`
    INSERT OR IGNORE INTO robot_capabilities (model_id, capability_key) VALUES (?, ?)
  `)
  const insertSkill = db.prepare(`
    INSERT OR IGNORE INTO skills
      (id, slug, name, category, version, price_krw, description, requirement,
       required_capabilities_json, settings_schema_json, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  const insertCompatibility = db.prepare(`
    INSERT OR IGNORE INTO skill_compatibility
      (model_id, skill_id, is_compatible, required_capabilities_json, unsupported_reason)
    VALUES (?, ?, ?, ?, ?)
  `)

  const seed = db.transaction(() => {
    for (const product of products) {
      const familyId = product.family.toLowerCase()
      insertProduct.run(
        familyId,
        familyId,
        product.family,
        product.category,
        `${product.family} robot family`,
        timestamp,
      )
      insertModel.run(
        product.id,
        familyId,
        product.name,
        product.model,
        product.tier.toLowerCase(),
        product.price,
        product.stock,
        product.tier === 'Premium' ? '2.4.1' : '1.8.0',
        JSON.stringify(product.capabilities),
        timestamp,
      )
      for (const capability of product.capabilities) {
        insertCapability.run(product.id, capability)
      }
    }

    for (const skill of skills) {
      insertSkill.run(
        skill.id,
        skill.slug,
        skill.name,
        skill.category,
        skill.version,
        skill.price,
        skill.description,
        skill.requirement,
        JSON.stringify(skill.requiredCapabilities),
        JSON.stringify({
          greeting: { type: 'string', maxLength: 80 },
          greetingTime: { enum: ['morning', 'afternoon', 'evening'] },
          ledColor: { type: 'hex-color' },
        }),
        timestamp,
      )

      for (const product of products) {
        const supported = skill.requiredCapabilities.every((capability) =>
          product.capabilities.includes(capability),
        )
        insertCompatibility.run(
          product.id,
          skill.id,
          supported ? 1 : 0,
          JSON.stringify(skill.requiredCapabilities),
          supported ? null : `${skill.requirement} 사양이 필요합니다.`,
        )
      }
    }
  })

  seed()
}
