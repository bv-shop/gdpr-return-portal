export function mergeMeta(orders: any, metaResponse: any) {
  return orders.edges.map((edge: any) => {
    const matchingOrder = metaResponse.orders.edges.find(
      (order: any) => order.node.name === edge.node.name
    );

    if (matchingOrder.node.metafield?.value) {
      const fullOrder = {
        ...edge.node,
        meta: JSON.parse(matchingOrder.node.metafield.value),
      };
      return fullOrder;
    }

    return edge.node;
  });
}
