import React, { useState } from "react";
import { format } from "date-fns";
import InvertBox from "./InvertBox";
import caretDownSvg from "../assets/caret-down-red.svg";
import caretUpSvg from "../assets/caret-up-red.svg";
import wariningSvg from "../assets/warning-mark.svg";
import { FulfillmentLineItem, TrackingEvent } from "gpc-shared-types";

type LineItemDetailProps = FulfillmentLineItem;

export const LineItemDetail = ({
  preshippingEvents = [],
  infoMessages = [],
  title,
}: LineItemDetailProps) => {
  const [trackingExpanded, setTrackingExpanded] = useState(false);

  return (
    <div className="line-item-detail">
      <InvertBox>
        <div className="tracking-item">
          <div className="item-line-detail__image">
            <img
              src="https://cdn.shopify.com/s/files/1/0726/8489/6566/products/Main_b9e0da7f-db89-4d41-83f0-7f417b02831d.jpg?v=1676244627"
              alt="item"
            />
          </div>
          <div className="item-line-detail__content">
            <div className="item-line-detail__expand-handler">
              <div className="item-line-detail__header">
                <p className="courier-name">
                  {/* {preshippingEvents?.[0]?.message || ""} */}
                </p>
                <div className="item-line-detail__description">{title}</div>
              </div>
              {preshippingEvents && preshippingEvents.length > 0 && (
                <div
                  className="item-line__track-item"
                  onClick={() => setTrackingExpanded(!trackingExpanded)}
                >
                  Track item
                  {trackingExpanded ? (
                    <img src={caretUpSvg} />
                  ) : (
                    <img src={caretDownSvg} />
                  )}
                </div>
              )}
            </div>
            {trackingExpanded && (
              <div className="expand-content">
                <table className="event-table">
                  <tbody>
                    {preshippingEvents.map((event) => (
                      <tr key={event.createdAt}>
                        <td>
                          <span className="event-date">
                            {format(new Date(event.createdAt), "d MMMM yyyy")}
                          </span>
                          <span className="event-time">
                            {format(new Date(event.createdAt), "h:mm a")}
                          </span>
                        </td>
                        <td className="event-description">
                          <span className="event-message">{event.message}</span>
                          <span className="event-location">
                            {event.location}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        {trackingExpanded &&
          infoMessages.map((message) => (
            <div className="warning-box">
              <div className="warning-icon">
                <img src={wariningSvg} alt="item" />
              </div>
              <div className="warning-text">{message}</div>
            </div>
          ))}
      </InvertBox>
    </div>
  );
};

export default LineItemDetail;
