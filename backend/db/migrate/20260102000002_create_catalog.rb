class CreateCatalog < ActiveRecord::Migration[8.1]
  def change
    create_table :categories do |t|
      t.string :name, null: false
      t.timestamps
    end
    add_index :categories, :name, unique: true

    create_table :products do |t|
      t.references :category, null: false, foreign_key: true
      t.string :sku, null: false
      t.string :name, null: false
      t.text :description
      t.integer :price_cents, null: false
      t.integer :quantity, null: false, default: 0
      t.boolean :active, null: false, default: true
      t.timestamps
    end
    add_index :products, :sku, unique: true
    add_index :products, :name
    add_check_constraint :products, "price_cents > 0", name: "products_price_positive"
    add_check_constraint :products, "quantity >= 0", name: "products_quantity_not_negative"
  end
end
