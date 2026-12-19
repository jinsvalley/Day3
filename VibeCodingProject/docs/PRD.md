# Product requirements

## Product vision

ROBO/ROOM combines a fictional robot product store with a per-robot software
skill marketplace. Users can discover companion-dog and quadruped concepts,
compare Basic and Premium models, and preview how compatible skills could be
installed and customized.

## Personas and roles

- **Guest:** explores products and skills, compares models, and uses the demo
  cart.
- **Customer:** creates an account and manages their own mock orders, owned
  robots, skill entitlements, installations, and per-robot settings.
- **Administrator:** will manage catalog, inventory, compatibility, releases,
  and orders through protected server routes.

## Product families

- **Momo companion robot:** approachable, interaction-first companion.
- **Atlas quadruped robot:** mobility and exploration-oriented platform.
- Each family has Basic and Premium sellable models. Premium capabilities are
  only available when the model's declared hardware and firmware support them.

All current products, images, prices, specifications, inventory, orders, and
device states are fictional demonstration content.

## MVP user journeys

1. Browse/filter robots → inspect a product → compare Basic/Premium → add a
   model to the cart → create a clearly labeled mock order.
2. Sign in → select an owned robot → check server-side compatibility → receive
   a free skill or mock-purchase a paid skill → simulate installation and
   activation → save settings for that robot.
3. Admin reviews catalog, skill releases, and mock activity in a preview
   dashboard.

## Current MVP acceptance criteria

- Signup/login/logout uses Argon2id hashes, SQLite-backed sessions, CSRF, and
  server-side authentication checks.
- Checkout validates SQLite prices and stock, stores orders transactionally,
  and derives robot ownership from the signed-in user and order.
- Orders, robots, entitlements, installation/activation state, settings, and
  simulator command history are persisted and scoped to the current user.
- Robot skill purchase and installation are blocked when model compatibility
  or ownership checks fail; paid entitlements cannot be duplicated per robot.
- Payment and device actions are clearly marked as simulations.

## Phase 1 prototype acceptance criteria (historical)

- Responsive Korean storefront and navigation across home, robots, product
  detail, comparison, skills, cart, checkout, login/signup, My Robots, robot
  detail, order history, account, admin preview, and not-found screens.
- Fictional local concept illustrations and sample catalog content.
- Product category/tier/search filters, cart quantity controls, and mock
  checkout work in the browser.
- Skill compatibility and installation are visibly labeled as simulations.
- Express exposes a health endpoint; no user, payment, or device data is
  persisted by the API.

## Explicit non-goals for the current MVP

- Password reset/change and administrator management endpoints.
- Real payment gateways, refunds, or shipping.
- MQTT/WebSocket device connectivity or physical movement/autonomy.

## Approved decisions

- Robot ownership is claimed from orders created by this store in the MVP.
- Skill licenses are attached to a specific robot; the same robot cannot buy
  the same skill twice.
- Initial UI locale is Korean and prices use KRW.
- Future administrator bootstrap uses environment-managed secrets.
