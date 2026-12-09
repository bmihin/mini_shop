class ApplicationController < ActionController::API
  include Authentication

  rescue_from ActiveRecord::RecordNotFound do
    render_error :not_found, "Not found"
  end
  rescue_from ActionController::ParameterMissing do |e|
    render_error :bad_request, e.message
  end

  private

  def render_error(status, message, details = nil)
    response.headers["WWW-Authenticate"] = 'Bearer realm="MiniShop"' if status == :unauthorized
    render json: { error: message, details: details }.compact, status: status
  end

  def render_invalid(record)
    render_error :unprocessable_content, "Validation failed", record.errors.to_hash
  end

  def require_admin
    render_error :forbidden, "Administrator access required" unless Current.user&.admin?
  end

  def render_rate_limited
    response.headers["Retry-After"] = "180"
    render_error :too_many_requests, "Too many attempts, try again later"
  end

  def user_json(user)
    { id: user.id, email_address: user.email_address, role: user.role }
  end

  def product_json(product)
    product.as_json(only: %i[id sku name description price_cents quantity active category_id])
           .merge("category" => product.category.name)
  end

  def cart_json(cart)
    items = cart.items.includes(:product).order(:id)
    {
      id: cart.id,
      items: items.map do |item|
        { id: item.id, product_id: item.product_id, name: item.product.name, sku: item.product.sku,
          unit_price_cents: item.product.price_cents, quantity: item.quantity,
          available: item.product.active? ? item.product.quantity : 0, subtotal_cents: item.subtotal_cents }
      end,
      total_cents: items.sum(&:subtotal_cents)
    }
  end

  def order_json(order, items: false)
    json = order.as_json(only: %i[id status total_cents created_at])
    json = json.merge("email_address" => order.user.email_address) if Current.user.admin?
    json["items"] = order.items.map { |i| i.as_json(only: %i[product_id product_name quantity unit_price_cents]) } if items
    json
  end

  def session_json(session)
    { token: session.token, expires_at: Session::LIFETIME.from_now.iso8601, user: user_json(session.user) }
  end

  def paginate(scope, per: 20)
    page = [ params[:page].to_i, 1 ].max
    scope.limit(per).offset((page - 1) * per)
  end
end
