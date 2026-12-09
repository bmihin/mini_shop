class CreateCartsAndOrders < ActiveRecord::Migration[8.1]
  def change
    create_table :carts do |t|
      t.references :user, null: false, foreign_key: true
      t.string :status, null: false, default: "active"
      t.timestamps
    end
    # One active cart per customer.
    add_index :carts, :user_id, unique: true, where: "status = 'active'", name: "index_carts_one_active_per_user"
    add_check_constraint :carts, "status IN ('active', 'checked_out')", name: "carts_status_check"

    create_table :cart_items do |t|
      t.references :cart, null: false, foreign_key: { on_delete: :cascade }
      t.references :product, null: false, foreign_key: true
      t.integer :quantity, null: false
      t.timestamps
    end
    add_index :cart_items, %i[cart_id product_id], unique: true
    add_check_constraint :cart_items, "quantity > 0", name: "cart_items_quantity_positive"

    create_table :orders do |t|
      t.references :user, null: false, foreign_key: true
      t.references :cart, null: false, foreign_key: true, index: { unique: true } # at most one order per cart
      t.string :status, null: false, default: "placed"
      t.integer :total_cents, null: false
      t.timestamps
    end
    add_index :orders, %i[user_id created_at]
    add_check_constraint :orders, "status IN ('placed', 'processing', 'shipped', 'completed')", name: "orders_status_check"
    add_check_constraint :orders, "total_cents >= 0", name: "orders_total_not_negative"

    create_table :order_items do |t|
      t.references :order, null: false, foreign_key: { on_delete: :cascade }
      t.references :product, null: false, foreign_key: true
      t.string :product_name, null: false
      t.integer :quantity, null: false
      t.integer :unit_price_cents, null: false
      t.timestamps
    end
    add_check_constraint :order_items, "quantity > 0", name: "order_items_quantity_positive"

    create_table :stock_movements do |t|
      t.references :product, null: false, foreign_key: true
      t.references :order, foreign_key: true
      t.string :movement_type, null: false
      t.integer :quantity, null: false
      t.timestamps
    end
    add_index :stock_movements, %i[product_id created_at]
    add_check_constraint :stock_movements, "movement_type IN ('receipt', 'withdrawal', 'sale')", name: "stock_movements_type_check"
    add_check_constraint :stock_movements, "quantity > 0", name: "stock_movements_quantity_positive"
  end
end
