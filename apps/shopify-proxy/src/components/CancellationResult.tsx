import React from "react";
import { useAtom } from "jotai";
import Header from "./Header";
import Box from "./Box";
import { ResultHeader } from "./ResultHeader";
import Table from "./Table";
import { cancelResultAtom, stepAtom } from "../atoms";

export const CancellationResult = () => {
  const [cancelResult] = useAtom(cancelResultAtom);
  const [, setStep] = useAtom(stepAtom);

  if (!cancelResult) return null;

  const currency = cancelResult.canceledItems[0].currency || "USD";
  const totalAmount = cancelResult.canceledItems.reduce(
    (acc, item) => acc + (parseFloat(item.price) * parseInt(item.quantity)),
    0
  );

  return (
    <div>
      <Header>Cancellation Result</Header>
      <Box>
        <ResultHeader>Items cancelled</ResultHeader>
        <Table>
          <tbody>
            <tr>
              <th>Request status</th>
              <td>Completed</td>
            </tr>
            <tr>
              <th>Reason for cancellation</th>
              <td>{cancelResult.reason || "No reason specified"}</td>
            </tr>
            <tr>
              <th>Resolution</th>
              <td>Refund</td>
            </tr>
            <tr>
              <th>Additional comments</th>
              <td>
                {cancelResult.comments || "No additional comments provided"}
              </td>
            </tr>
          </tbody>
        </Table>

        <Table>
          <tbody>
            <tr>
              <th>Product name</th>
              <th>Status</th>
              <th>Quantity</th>
              <th>Amount</th>
            </tr>
            {cancelResult.canceledItems.map((item) => (
              <tr key={item.id}>
                <td>{item.title}</td>
                <td>Cancelled</td>
                <td>{item.quantity}</td>
                <td>
                  {item.currency}{" "}
                  {parseFloat(item.price) * parseInt(item.quantity)}
                </td>
              </tr>
            ))}
            <tr>
              <td></td>
              <td></td>
              <th>Product refund</th>
              <td>
                {currency} {totalAmount}
              </td>
            </tr>
            <tr>
              <td></td>
              <td></td>
              <th>Delivery refund</th>
              <td>0.00</td>
            </tr>
            <tr>
              <td></td>
              <td></td>
              <th>Total refund</th>
              <td>
                {currency} {totalAmount}
              </td>
            </tr>
          </tbody>
        </Table>
        {/* <Button active onClick={() => setStep(1)}>
          Back to orders
        </Button> */}
      </Box>
    </div>
  );
};

export default CancellationResult;
