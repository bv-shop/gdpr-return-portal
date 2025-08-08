import { useAtom } from "jotai";
import React from "react";
import {
  intentionAtom,
  loadableItemsAtom,
  selectedItemsAtom,
  stepAtom,
} from "../atoms";
import Box from "./Box";
import Button from "./Button";
import Header from "./Header";
import ItemList from "./ItemList";
import Label from "./Label";
import OrderSelect from "./OrderSelect";

export const FirstStep = () => {
  const [intention, setIntention] = useAtom(intentionAtom);
  const [value] = useAtom(loadableItemsAtom);
  const [selectedItems, setSelectedItems] = useAtom(selectedItemsAtom);
  const [, setStep] = useAtom(stepAtom);

  const toggleItemSelection = (id: string, selected: boolean) => {
    if (selected && value.state === "hasData") {
      setSelectedItems([
        ...selectedItems,
        value.data.find((item) => item.id === id),
      ]);
    } else {
      setSelectedItems(selectedItems.filter((item) => item.id !== id));
    }
  };

  return (
    <div className="select-items">
      <Header>Return or cancel items</Header>
      <div className="select-items__content">
        <Box>
          <div>
            <Label>I want to: </Label>
            <div className="btn-group">
              <Button
                active={intention === "return"}
                onClick={() => setIntention("return")}
              >
                Return an item
              </Button>
              <Button
                active={intention === "cancel"}
                onClick={() => setIntention("cancel")}
              >
                Cancel an item
              </Button>
            </div>
          </div>
          {intention === "cancel" && value.state === "hasData" && (
            <div>
              <Label>Choose item(s) to return:</Label>
              <ItemList
                items={value.data}
                selectedItems={selectedItems.map((item) => item.id)}
                onSelectionChange={toggleItemSelection}
              />
            </div>
          )}
        </Box>
        <OrderSelect
          items={selectedItems.map((item) => item.id)}
          buttonLabel="Continue"
          onButtonClick={() => {
            if (selectedItems.length > 0) {
              setStep(2);
            }
          }}
        />
      </div>
    </div>
  );
};

export default FirstStep;
