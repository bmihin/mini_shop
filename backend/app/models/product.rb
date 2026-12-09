class Product < ApplicationRecord
  belongs_to :category
  has_many :stock_movements, dependent: :restrict_with_error
  has_many :order_items, dependent: :restrict_with_error
  has_many :cart_items, dependent: :destroy

  scope :active, -> { where(active: true) }
  scope :search, ->(q) {
    next all if q.blank?
    pattern = "%#{sanitize_sql_like(q.strip)}%"
    where("products.name ILIKE :p OR products.sku ILIKE :p", p: pattern)
  }

  normalizes :sku, with: ->(sku) { sku.strip.upcase }

  validates :sku, presence: true, uniqueness: true
  validates :name, presence: true
  validates :price_cents, numericality: { only_integer: true, greater_than: 0 }
  validates :quantity, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  # Creates a product; any opening stock is recorded as a receipt so that every
  # quantity change has a stock movement. Later changes go through StockMovement.apply!.
  def self.create_with_stock(attributes)
    opening = attributes[:quantity].to_i
    product = new(attributes.except(:quantity).merge(quantity: 0))
    transaction do
      product.save!
      StockMovement.apply!(product, :receipt, opening) if opening.positive?
    end
    product
  rescue ActiveRecord::RecordInvalid
    product
  end
end
