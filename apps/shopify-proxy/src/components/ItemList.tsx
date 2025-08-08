import ItemLine from "./ItemLine";

export type ProductListProps = {
  items: any[];
  selectedItems?: any[];
  onSelectionChange: (id: string, selected: boolean) => void;
};

export const ProductList = ({
  items,
  selectedItems = [],
  onSelectionChange,
}: ProductListProps) => {
  console.log({items});
  
  return (

    <div className="item-list">
      {items.map((item) => (
        <ItemLine
          {...item.node}
          key={item.node.id}
          selected={selectedItems.includes(item.node.variant.id)}
          onSelectionChange={onSelectionChange}
        />
      ))}
    </div>
  );
};

export default ProductList;
