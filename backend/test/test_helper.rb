ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

module ActiveSupport
  class TestCase
    parallelize(workers: :number_of_processors)

    PASSWORD = "password123".freeze

    setup { Rails.cache.clear } # rate-limit counters live in the cache

    def create_user(role: :customer)
      User.create!(email_address: "user#{SecureRandom.hex(4)}@example.com", password: PASSWORD, role: role)
    end

    def create_product(price_cents: 1000, quantity: 10, **attrs)
      category = Category.first_or_create!(name: "General")
      Product.create_with_stock(category_id: category.id, sku: "SKU#{SecureRandom.hex(3)}", name: "Product #{SecureRandom.hex(2)}",
                                price_cents: price_cents, quantity: quantity, **attrs).tap { |p| raise p.errors.full_messages.to_sentence unless p.persisted? }
    end

    def auth(user)
      { "Authorization" => "Bearer #{user.sessions.create!.token}" }
    end

    def cart_with(user, *pairs)
      user.active_cart.tap { |cart| pairs.each { |product, qty| cart.items.create!(product: product, quantity: qty) } }
    end
  end
end
