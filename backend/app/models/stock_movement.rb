class StockMovement < ApplicationRecord
  class InsufficientStock < StandardError; end

  belongs_to :product
  belongs_to :order, optional: true

  enum :movement_type, { receipt: "receipt", withdrawal: "withdrawal", sale: "sale" }, validate: true

  validates :quantity, numericality: { only_integer: true, greater_than: 0 }

  # Applies a movement to a product under a row lock, keeping stock non-negative.
  def self.apply!(product, movement_type, quantity, order: nil)
    transaction do
      product.lock!
      movement = create!(product: product, order: order, movement_type: movement_type, quantity: quantity)
      delta = movement.receipt? ? movement.quantity : -movement.quantity
      raise InsufficientStock, product.name if product.quantity + delta < 0

      product.update_columns(quantity: product.quantity + delta, updated_at: Time.current)
      movement
    end
  end
end
