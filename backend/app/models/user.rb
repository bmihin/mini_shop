class User < ApplicationRecord
  has_secure_password
  has_many :sessions, dependent: :destroy
  has_many :carts, dependent: :destroy
  has_many :orders, dependent: :restrict_with_error

  enum :role, { customer: "customer", admin: "admin" }, default: :customer, validate: true

  normalizes :email_address, with: ->(email) { email.strip.downcase }

  validates :email_address, presence: true, uniqueness: true, length: { maximum: 254 },
                            format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :password, length: { minimum: 8 }, allow_nil: true

  # The user's single active cart, created on first use.
  def active_cart
    carts.active.first || carts.create!
  rescue ActiveRecord::RecordNotUnique
    carts.active.first!
  end
end
