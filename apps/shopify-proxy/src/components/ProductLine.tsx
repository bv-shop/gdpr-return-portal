import { OrderItem } from "gpc-shared-types";

export type ProductLineProps = OrderItem & {};

// export const ProductLine = ({
//   title,
//   price,
//   currency,
//   quantity,
// }: ProductLineProps) => {

const ProductLine: React.FC<ProductLineProps> = ({
  title,
  // priceV2,
  variant,
  quantity,
}: ProductLineProps) => {

  return (
    <div className="product-line">
      <div className="product-line__image">
        {variant != null ? (
        <img src={`${variant.image.url}`}/>
        ) : (
        <img src="https://cdn.shopify.com/s/files/1/0726/8489/6566/products/Main_b9e0da7f-db89-4d41-83f0-7f417b02831d.jpg?v=1676244627" />
        )}
        {/* <img src="https://cdn.shopify.com/s/files/1/0726/8489/6566/products/Main_b9e0da7f-db89-4d41-83f0-7f417b02831d.jpg?v=1676244627" /> */}

      </div>
      <div className="product-line__name">
        <p>
          {quantity}x {title}
        </p>
      </div>
      <div className="product-line__price">
        <p>
          {/* {currency} {price} */}
          {/* {priceV2.currencyCode} {priceV2.amount} */}
          {variant != null && variant.price.currencyCode} {variant != null && variant.price.amount}
        </p>
      </div>
    </div>
  );
};

export default ProductLine;
