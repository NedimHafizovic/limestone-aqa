-- W3Schools sample database: Customers, Orders, OrderDetails, Products, Shippers.
-- Written for the W3Schools Try-It editor: plain joins, EXISTS and aggregates, no vendor-specific features.

-- ---------------------------------------------------------------------------------------------
-- Query 1. Customers who used United Package as their shipper.
-- One row per customer with the number of United Package orders and their total value
-- (Quantity x Product price), highest value first.
--  * The shipper is identified by joining Shippers on its name, not by a hard-coded ShipperID.
--  * Joining OrderDetails gives one row per order line, so orders are counted with
--    COUNT(DISTINCT o.OrderID); a plain COUNT would count lines, not orders.
--  * Grouped by CustomerID (plus the selected name and country) so two customers with the
--    same name are never merged.
-- ---------------------------------------------------------------------------------------------
SELECT
    c.CustomerName,
    c.Country,
    COUNT(DISTINCT o.OrderID)           AS UnitedPackageOrders,
    ROUND(SUM(od.Quantity * p.Price), 2) AS TotalValue
FROM Customers AS c
INNER JOIN Orders       AS o  ON o.CustomerID = c.CustomerID
INNER JOIN Shippers     AS s  ON s.ShipperID  = o.ShipperID
INNER JOIN OrderDetails AS od ON od.OrderID   = o.OrderID
INNER JOIN Products     AS p  ON p.ProductID  = od.ProductID
WHERE s.ShipperName = 'United Package'
GROUP BY c.CustomerID, c.CustomerName, c.Country
ORDER BY TotalValue DESC;


-- ---------------------------------------------------------------------------------------------
-- Query 2. Customers who placed at least one order but never used United Package.
--  * EXISTS keeps only customers with at least one order.
--  * NOT EXISTS removes every customer who used United Package on ANY order. Filtering order
--    rows by shipper instead would wrongly keep customers who used United Package on some
--    orders and another shipper on others.
--  * Customers is not joined to Orders in the outer query, so each customer appears once.
-- ---------------------------------------------------------------------------------------------
SELECT
    c.CustomerID,
    c.CustomerName,
    c.Country
FROM Customers AS c
WHERE EXISTS (
        SELECT 1
        FROM Orders AS o
        WHERE o.CustomerID = c.CustomerID
    )
  AND NOT EXISTS (
        SELECT 1
        FROM Orders   AS o
        INNER JOIN Shippers AS s ON s.ShipperID = o.ShipperID
        WHERE o.CustomerID  = c.CustomerID
          AND s.ShipperName = 'United Package'
    )
ORDER BY c.CustomerName;
