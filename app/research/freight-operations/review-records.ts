// Text and prior decisions mirror the public document-decisions.csv. No live software runs here.
export const records = [
  ["P1", "Delivery record|Load 611|Receiver signature: Alex Example", "Accept", "Accept"],
  ["P2", "Delivery record|Load 611|Receiver signature:", "Reject", "Reject"],
  ["P3", "Delivery record|Load 611|Page 1 of 2", "Manual review", "Manual review"],
  ["P4", "Delivery record|Load 608|Receiver signature: Alex Example", "Reject", "Reject"],
  ["P5", "Delivery record|Page 2 of 2|Receiver signature: Alex Example", "Manual review", "Manual review"],
  ["I1", "Invoice HF-31077|Total USD 1950.00", "Duplicate warning", "Duplicate warning"],
  ["I2", "Invoice HF-31078|Total USD 1950.00", "No warning", "No warning"],
  ["I3", "Invoice HF31077|Total USD 1950.00", "Duplicate warning", "No warning"],
  ["I4", "Carrier statement|Total USD 1950.00", "Duplicate warning", "Duplicate warning"],
  ["I5", "Invoice HF-31078|Total USD 2080.00", "Amount warning", "Amount warning"],
  ["I6", "Invoice HF-31078|Deposit USD 200.00|Total USD 1950.00", "No warning", "Amount warning"],
  ["O1", "Order R24|Pickup 10:30|Rate USD 1950.00", "Same order", "Same order"],
  ["O2", "Order R24|Pickup 08:00|Rate USD 1950.00", "Pickup changed", "Pickup changed"],
  ["O3", "Order R25|Pickup 10:30|Rate USD 1950.00", "Reference changed", "Reference changed"],
  ["O4", "Order R24|Pickup 10:30|Rate USD 1950.01", "Rate changed", "Rate changed"],
  ["O5", "Order R24|Pickup 11:00|Rate USD 2100.00", "Rate and pickup changed", "Rate and pickup changed"],
] as const;
