module Api
  module V1
    module Admin
      class DashboardController < BaseController
        LOW_STOCK = 5

        def show
          render json: {
            orders_by_status: Order.statuses.keys.index_with { |s| Order.where(status: s).count },
            orders_total: Order.count,
            revenue_cents: Order.sum(:total_cents),
            products_total: Product.count,
            inventory_units: Product.sum(:quantity),
            inventory_value_cents: Product.sum("quantity * price_cents"),
            low_stock: Product.where(quantity: ...LOW_STOCK).order(:quantity, :name).limit(10)
                              .as_json(only: %i[id sku name quantity]),
            low_stock_threshold: LOW_STOCK
          }
        end
      end
    end
  end
end
