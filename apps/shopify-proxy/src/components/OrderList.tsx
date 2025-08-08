import { yupResolver } from "@hookform/resolvers/yup";
import { Order } from "gpc-shared-types";
import { useAtom } from "jotai";
import * as _ from "lodash";
import React, { useMemo, useState } from "react";
import { useForm, Controller, SubmitHandler } from "react-hook-form";
import * as yup from "yup";
import Box from "./Box";
import Button from "./Button";
import OrderLine from "./OrderLine";
import PaginationButton from "./PaginationButton";
import Select from "./Select";
import TextField from "./TextField";
import { orderItemData } from "../authAtoms";
import paginationFirstSvg from "../assets/pagination-first.svg";
import paginationLastSvg from "../assets/pagination-last.svg";
import paginationNextSvg from "../assets/pagination-next.svg";
import paginationPreviousSvg from "../assets/pagination-prev.svg";

export type OrderListProps = {
  orders?: Order[];
};

const searchFormSchema = yup.object({
  keyword: yup.string(),
});

export type SearchFormDataType = yup.InferType<typeof searchFormSchema>;

const DURATIONS = ["Last 60 days", "2023", "2022", "2021"];

export const OrderList = ({ orders = [] }: OrderListProps) => {
  const [searchkeyword, setSearchKeyword] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [duration, setDuration] = useState(DURATIONS[0]);
  const searchFormMethods = useForm<SearchFormDataType>({
    resolver: yupResolver(searchFormSchema),
    defaultValues: {
      keyword: "",
    },
  });

  const search: SubmitHandler<SearchFormDataType> = (data) => {
    setSearchKeyword(data.keyword || "");
    setCurrentPage(1);
  };

  // Old code........

  // const { orders: filteredOrders, total } = useMemo(() => {
  //   const timeFilteredResult = orders.filter((order) => {
  //     const orderDate = new Date(order.createdAt);
  //     const today = new Date();

  //     if (duration === "Last 60 days") {
  //       return orderDate > new Date(today.setDate(today.getDate() - 60));
  //     }

  //     if (duration === "2023") {
  //       return orderDate.getFullYear() === 2023;
  //     }

  //     if (duration === "2022") {
  //       return orderDate.getFullYear() === 2022;
  //     }

  //     if (duration === "2021") {
  //       return orderDate.getFullYear() === 2021;
  //     }
  //   });

  //   const searchResult =
  //     searchkeyword === ""
  //       ? timeFilteredResult
  //       : timeFilteredResult.filter((order) =>
  //           order.items.some((item) =>
  //             _.lowerCase(item.title).includes(searchkeyword)
  //           )
  //         );

  //   const paginatedResult = searchResult.slice(
  //     (currentPage - 1) * 10,
  //     currentPage * 10
  //   );

  //   return {
  //     orders: paginatedResult,
  //     total: searchResult.length,
  //   };
  // }, [searchkeyword, currentPage, duration]);

  /**
   * New Code for Customer Listing
   * Date: 4-August-2023
   *
   */
  // const { node: orderData } = orders; // Destructure the data to get the order information

  const [orderItemdata, setOrderItemData] = useAtom(orderItemData);
  const { orders: filteredOrders, total } = useMemo(() => {
    const timeFilteredResult = orders.filter((order: any) => {
      const orderDate = new Date(order.processedAt); // Correctly access the processedAt date
      const today = new Date();

      if (duration === "Last 60 days") {
        return orderDate > new Date(today.setDate(today.getDate() - 60));
      }

      if (duration === "2023") {
        return orderDate.getFullYear() === 2023;
      }

      if (duration === "2022") {
        return orderDate.getFullYear() === 2022;
      }

      if (duration === "2021") {
        return orderDate.getFullYear() === 2021;
      }

      return true; // Return true to include all orders if no duration matches
    });
    let searchResult =
      searchkeyword === ""
        ? timeFilteredResult
        : timeFilteredResult.filter((order: any) =>
            order.lineItems.edges.some((item: any) =>
              _.lowerCase(item.node.title).includes(_.lowerCase(searchkeyword))

            )
          );

    searchResult.length == 0
      ? (searchResult = timeFilteredResult.filter((order: any) =>
          order.name.includes(searchkeyword)
        ))
      : "";
    // console.log('Search Result => ',searchResult);
    const paginatedResult = searchResult.slice(
      (currentPage - 1) * 10,
      currentPage * 10
    );

    // setOrderItemData(paginatedResult ? paginatedResult : []);
    // return paginatedResult;
    return {
      orders: paginatedResult,
      total: searchResult.length,
    };
  }, [orders, searchkeyword, currentPage, duration]);

  // const total = filteredOrders.length;
  const numberOfPages = Math.ceil(total / 10);
  return (
    <div className="gpc-returns__orders">
      <Box className="order-box">
        <div>
          <div className="gpc-returns__box-header">
            <h3>My Orders</h3>
            <div>
              <form
                className="search-box__group"
                onSubmit={searchFormMethods.handleSubmit(search)}
              >
                <Controller
                  name="keyword"
                  control={searchFormMethods.control}
                  render={({ field: { onChange, value } }) => (
                    <TextField
                      onChange={onChange}
                      value={value}
                      placeholder="Search your orders"
                    />
                  )}
                />

                <Button active type="submit">
                  Search
                </Button>
              </form>
            </div>
          </div>
          <div className="gpc-returns__time-filter">
            <p>View orders from:</p>
            <Select
              items={DURATIONS}
              onChange={(e) => {
                setDuration(e);
              }}
              selectedItem={duration}
              classNamePrefix="gpc-returns__time-filter__select"
            />
          </div>
        </div>

        {filteredOrders.map((order: any) => (
          // <OrderLine key={order.id} {...order} {...orders}/>
          // <OrderLine key={order.id} {...orders}/>
          <OrderLine key={order.id} {...order} orders={orders} />
        ))}
        <div className="orders__pagination">
          <div className="showing-result">
            Showing 1 - {total < 10 ? total : 10} of {total} results
          </div>
          <div className="pagination-control">
            <PaginationButton onClick={() => setCurrentPage(1)}>
              <img src={paginationFirstSvg} alt="pagination first" />
            </PaginationButton>
            <PaginationButton
              onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
            >
              <img src={paginationPreviousSvg} alt="pagination previous" />
            </PaginationButton>
            {Array.from({ length: numberOfPages }).map((_, index) => (
              <PaginationButton
                key={index}
                active={index + 1 === currentPage}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </PaginationButton>
            ))}
            <PaginationButton>
              <img
                src={paginationNextSvg}
                onClick={() =>
                  currentPage < numberOfPages && setCurrentPage(currentPage + 1)
                }
                alt="pagination next"
              />
            </PaginationButton>
            <PaginationButton>
              <img
                src={paginationLastSvg}
                onClick={() => setCurrentPage(numberOfPages)}
                alt="pagination last"
              />
            </PaginationButton>
          </div>
        </div>
        <div className="gpc-returns__contact-btn">
          <p>Need help with an order?</p>
          <a
            href="https://www.4wd247.com/pages/contact"
            className="gpc-returns__button contact-btn"
            target="_blank"
          >
            Contact us
          </a>
        </div>
      </Box>
    </div>
  );
};

export default OrderList;
