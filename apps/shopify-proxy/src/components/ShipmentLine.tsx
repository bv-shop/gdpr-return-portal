import React from "react";
import classNames from "classnames";
import checkMarkSvg from "../assets/check-mark.svg";
import ProductLine from "./ProductLine";
import { Fulfillment } from "gpc-shared-types";

export type ShipmentLineProps = Fulfillment & {
  numberOfShipments: number;
  shipmentIndex: number;
};

export const ShipmentLine = ({
  items,
  shipmentIndex,
  numberOfShipments,
  shipmentStatus,
}: ShipmentLineProps) => {
  let shouldShipped = false;
  let shouldDelivered = false;

  if (shipmentStatus === "delivered") {
    shouldShipped = true;
    shouldDelivered = true;
  }

  if (
    [
      "attempted_delivery",
      "in_transit",
      "ready_for_pickup",
      "confirmed",
      "out_for_delivery",
    ].includes(shipmentStatus || "")
  ) {
    shouldShipped = true;
  }

  const shippedItemClass = classNames({
    "shipment-line__progress-bar__item": true,
    active: shouldShipped,
  });

  const deliveredItemClass = classNames({
    "shipment-line__progress-bar__item": true,
    active: shouldDelivered,
  });

  return (
    <div className="shipment-line">
      <div className="shipment-line__count">
        Shipment {shipmentIndex} of {numberOfShipments}
      </div>
      <div className="shipment-line__status">Delivered 25 January</div>
      {items.map((item) => (
        <ProductLine {...item} key={item.id} />
      ))}
      <div className="shipment-line__progress-bar">
        <div className="shipment-line__progress-bar__item active">
          Paid <img className="checkmark-icon" src={checkMarkSvg} />
        </div>
        <div className={shippedItemClass}>
          Shipped{" "}
          {shouldShipped && (
            <img className="checkmark-icon" src={checkMarkSvg} />
          )}
        </div>
        <div className={deliveredItemClass}>
          Delivered{" "}
          {shouldDelivered && (
            <img className="checkmark-icon" src={checkMarkSvg} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ShipmentLine;
