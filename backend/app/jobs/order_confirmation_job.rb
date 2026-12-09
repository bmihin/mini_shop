# Simulates sending an order confirmation after the order is committed.
class OrderConfirmationJob < ApplicationJob
  discard_on ActiveJob::DeserializationError

  def perform(order)
    Rails.logger.info("Order ##{order.id}: confirmation sent to #{order.user.email_address}")
  end
end
