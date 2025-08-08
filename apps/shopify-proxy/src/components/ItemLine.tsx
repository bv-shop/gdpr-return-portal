import { Checkbox } from "./Checkbox";

export type ItemLineProps = {
  id: string;
  title: string;
  currentQuantity: number;
  price:string;
  currency: string;
  variant: {
    id: string;
    image: {
      url:string;
    }
    title: string
    price: {
      amount:string; 
      currencyCode: string;
    }
    amount: string;
    currencyCode: string;
  }

  selected?: boolean;
  onSelectionChange?: (id: string, selected: boolean) => void;
};

export const ItemLine = ({
  id,
  title,
  currentQuantity,
  variant,
  price,
  currency,
  selected,
  onSelectionChange,
}: ItemLineProps) => {
  console.log({variant});
  console.log("Selected =>", selected);
  
  let newId:any = variant != null && variant.id.split("/").pop();
  console.log({newId});
  return (
    <div className="item-line">
      <Checkbox
        checked={selected}
        onChange={() => onSelectionChange?.(variant.id != null && newId, !selected)}
      />
      <div className="item-line__image">
        { variant != null ? (
          <img
          src={`${variant?.image?.url}`}
          alt="item"
        />
        ) : (
          <img
          src="https://cdn.shopify.com/s/files/1/0726/8489/6566/products/Main_b9e0da7f-db89-4d41-83f0-7f417b02831d.jpg?v=1676244627"
          alt="item"
        />
        )}
      </div>
      <div className="item-line__details">
        <div className="item-line__name">{title}</div>
        <div className="item-line__price-quantity">
          <div className="item-line__quantity">Qty: {currentQuantity}</div>
          <div className="item-line__price">
            {variant.price.amount} {variant.price.currencyCode}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemLine;
