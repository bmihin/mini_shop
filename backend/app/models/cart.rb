class Cart < ApplicationRecord
  belongs_to :user
  has_many :items, class_name: "CartItem", dependent: :destroy
  has_one :order, dependent: :restrict_with_error

  enum :status, { active: "active", checked_out: "checked_out" }, default: :active, validate: true

  def total_cents
    items.includes(:product).sum(&:subtotal_cents)
  end
end
