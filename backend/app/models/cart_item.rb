class CartItem < ApplicationRecord
  belongs_to :cart
  belongs_to :product

  validates :quantity, numericality: { only_integer: true, greater_than: 0 }
  validates :product_id, uniqueness: { scope: :cart_id }
  validate :product_must_be_active, on: :create

  def subtotal_cents = quantity * product.price_cents

  private

  def product_must_be_active
    errors.add(:product, "is not available") unless product&.active?
  end
end
