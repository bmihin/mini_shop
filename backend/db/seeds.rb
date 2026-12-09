# Demo data. Idempotent: safe to run repeatedly.
User.find_or_create_by!(email_address: "admin@example.com") { |u| u.password = "password123"; u.role = :admin }
customer = User.find_or_create_by!(email_address: "customer@example.com") { |u| u.password = "password123" }

CATALOG = {
  "Electronics" => [
    [ "ELEC-001", "Wireless Mouse", "Ergonomic 2.4 GHz wireless mouse.", 2499, 40 ],
    [ "ELEC-002", "Mechanical Keyboard", "Tactile switches, full-size layout.", 8999, 25 ],
    [ "ELEC-003", "USB-C Hub", "7-in-1 hub with HDMI and card reader.", 3999, 30 ],
    [ "ELEC-004", "27\" Monitor", "QHD IPS display, 75 Hz.", 22900, 8 ],
    [ "ELEC-005", "Webcam 1080p", "Autofocus webcam with microphone.", 4999, 3 ],
    [ "ELEC-006", "Bluetooth Speaker", "Portable, 12 hours of battery life.", 5999, 15 ]
  ],
  "Home & Kitchen" => [
    [ "HOME-001", "Ceramic Mug", "350 ml dishwasher-safe mug.", 899, 100 ],
    [ "HOME-002", "French Press", "1 litre stainless steel coffee press.", 2999, 20 ],
    [ "HOME-003", "Chef's Knife", "20 cm high-carbon steel blade.", 4500, 12 ],
    [ "HOME-004", "Cutting Board", "Bamboo board, 40 x 28 cm.", 1999, 35 ],
    [ "HOME-005", "Desk Lamp", "LED lamp with adjustable brightness.", 3499, 18 ]
  ],
  "Books" => [
    [ "BOOK-001", "Ruby Programming Basics", "A practical introduction to Ruby.", 3299, 50 ],
    [ "BOOK-002", "Rails in Practice", "Building web apps the Rails way.", 3999, 45 ],
    [ "BOOK-003", "PostgreSQL Internals", "How the database really works.", 4499, 20 ],
    [ "BOOK-004", "TypeScript Handbook", "Types for JavaScript developers.", 2999, 0 ]
  ],
  "Outdoor" => [
    [ "OUT-001", "Camping Tent", "2-person, 3-season tent.", 12900, 10 ],
    [ "OUT-002", "Water Bottle", "750 ml insulated bottle.", 1999, 60 ],
    [ "OUT-003", "Hiking Backpack", "40 litre pack with rain cover.", 8900, 14 ],
    [ "OUT-004", "Headlamp", "Rechargeable 400 lumen headlamp.", 2499, 4 ]
  ]
}

CATALOG.each do |category_name, products|
  category = Category.find_or_create_by!(name: category_name)
  products.each do |sku, name, description, price_cents, quantity|
    next if Product.exists?(sku: sku)
    product = Product.create_with_stock(category_id: category.id, sku: sku, name: name, description: description,
                                        price_cents: price_cents, quantity: quantity)
    raise product.errors.full_messages.to_sentence unless product.persisted?
  end
end

if Order.none?
  [ [ "ELEC-001", 1 ], [ "BOOK-002", 2 ] ].then do |lines|
    cart = customer.active_cart
    lines.each { |sku, qty| cart.items.create!(product: Product.find_by!(sku: sku), quantity: qty) }
    Order.checkout!(cart).processing!
  end
  cart = customer.active_cart
  cart.items.create!(product: Product.find_by!(sku: "HOME-001"), quantity: 2)
  Order.checkout!(cart)
end

puts "Seeded: #{User.count} users, #{Category.count} categories, #{Product.count} products, #{Order.count} orders"
