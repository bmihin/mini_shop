class Order < ApplicationRecord
  class EmptyCart < StandardError; end
  class Unavailable < StandardError; end
  class PriceChanged < StandardError; end

  belongs_to :user
  belongs_to :cart
  has_many :items, class_name: "OrderItem", dependent: :destroy
  has_many :stock_movements, dependent: :restrict_with_error

  enum :status, { placed: "placed", processing: "processing", shipped: "shipped", completed: "completed" },
       default: :placed, validate: true

  scope :newest_first, -> { order(created_at: :desc, id: :desc) }

  # Places an order for the cart in one transaction. Products are row-locked in id order
  # (avoiding deadlocks), prices and availability are re-checked against current data,
  # stock is decremented and each change is recorded as a stock movement.
  def self.checkout!(cart, expected_total_cents: nil)
    order = transaction do
      cart.lock!
      raise EmptyCart unless cart.active?

      items = cart.items.order(:product_id).to_a
      raise EmptyCart if items.empty?

      products = Product.lock.where(id: items.map(&:product_id)).order(:id).index_by(&:id)
      items.each do |item|
        product = products.fetch(item.product_id)
        raise Unavailable, product.name unless product.active? && product.quantity >= item.quantity
      end

      total = items.sum { |item| item.quantity * products[item.product_id].price_cents }
      raise PriceChanged if expected_total_cents && expected_total_cents != total

      create!(user: cart.user, cart: cart, total_cents: total).tap do |order|
        items.each do |item|
          product = products[item.product_id]
          order.items.create!(product: product, product_name: product.name, quantity: item.quantity,
                              unit_price_cents: product.price_cents)
          StockMovement.apply!(product, :sale, item.quantity, order: order)
        end
        cart.checked_out!
      end
    end

    OrderConfirmationJob.perform_later(order) # after commit
    order
  end
end
