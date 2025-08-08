import classNames from "classnames";
import React from "react";
import checkMarkSvg from "../assets/check-mark.svg";

export type ShipmentProgressProps = {
  shouldShipped?: boolean;
  shouldDelivered?: boolean;
};

export const ShipmentProgress = ({
  shouldDelivered,
  shouldShipped,
}: ShipmentProgressProps) => {
  const shippedItemClass = classNames({
    "shipment-line__progress-bar__item": true,
    active: shouldShipped,
  });

  const deliveredItemClass = classNames({
    "shipment-line__progress-bar__item": true,
    active: shouldDelivered,
  });

  return (
    <div className="shipment-line__progress-bar">
      <div className="shipment-line__progress-bar__item active">
        Paid <img className="checkmark-icon" src={checkMarkSvg} />
      </div>
      <div className={shippedItemClass}>
        Shipped{" "}
        {shouldShipped && <img className="checkmark-icon" src={checkMarkSvg} />}
      </div>
      <div className={deliveredItemClass}>
        Delivered{" "}
        {shouldDelivered && (
          <img className="checkmark-icon" src={checkMarkSvg} />
        )}
      </div>
    </div>
  );
};

export default ShipmentProgress;
