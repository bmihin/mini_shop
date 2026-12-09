module Api
  module V1
    module Admin
      class StockMovementsController < BaseController
        def index
          movements = StockMovement.includes(:product).order(created_at: :desc, id: :desc)
          movements = movements.where(product_id: params[:product_id]) if params[:product_id].present?
          render json: paginate(movements, per: 50).map { |m| movement_json(m) }
        end

        # Stock receipts and manual withdrawals; sales are only created by checkout.
        def create
          attrs = params.expect(stock_movement: [ :product_id, :movement_type, :quantity ])
          unless attrs[:movement_type].in?(%w[receipt withdrawal])
            return render_error(:unprocessable_content, "Movement type must be receipt or withdrawal")
          end

          movement = StockMovement.apply!(Product.find(attrs[:product_id]), attrs[:movement_type], attrs[:quantity].to_i)
          render json: movement_json(movement), status: :created
        rescue StockMovement::InsufficientStock
          render_error :unprocessable_content, "Insufficient stock for this withdrawal"
        rescue ActiveRecord::RecordInvalid => e
          render_invalid e.record
        end

        private

        def movement_json(m)
          m.as_json(only: %i[id product_id order_id movement_type quantity created_at]).merge("product_name" => m.product.name)
        end
      end
    end
  end
end
