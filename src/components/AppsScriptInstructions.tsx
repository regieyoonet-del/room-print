/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Clipboard, Check, HelpCircle, FileText, Database } from 'lucide-react';

export default function AppsScriptInstructions() {
  const [copied, setCopied] = useState(false);

  const appsScriptCode = `/**
 * Google Apps Script for Room Print B2B Hub Backend
 * 
 * Instructions:
 * 1. Open a Google Sheet.
 * 2. Click Extensions > Apps Script.
 * 3. Delete any default code and paste this script.
 * 4. Click Save (disk icon).
 * 5. Click Deploy > New deployment.
 * 6. Select Type: Web app.
 * 7. Set Description: "Room Print Backend"
 * 8. Set Execute as: "Me" (your email)
 * 9. Set Who has access: "Anyone"
 * 10. Click Deploy, authorize permissions, and copy the Web App URL.
 * 11. Paste that Web App URL in the Settings tab of this app.
 */

function doGet(e) {
  var action = e.parameter.action;
  var sheet = SpreadsheetApp.getActiveSpreadsheet();
  
  // Create sheets if they do not exist
  initSheets(sheet);
  
  if (action === "getProducts") {
    return getJsonOutput(getTableData(sheet, "Products"));
  }
  
  if (action === "getOrders") {
    return getJsonOutput(getOrdersWithItems(sheet));
  }
  
  return getJsonOutput({ status: "success", message: "Room Print Apps Script is active" });
}

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet();
  initSheets(sheet);
  
  var payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return getJsonOutput({ status: "error", message: "Invalid JSON format" });
  }
  
  if (payload.action === "createOrder") {
    return getJsonOutput(saveNewOrder(sheet, payload.order));
  }
  
  return getJsonOutput({ status: "error", message: "Unknown action" });
}

function initSheets(ss) {
  var sheets = ["Orders", "OrderItems", "Products"];
  
  // Headers definitions
  var headers = {
    "Orders": ["Order ID", "Order Number", "Company Name", "Contact Email", "Contact Person", "Delivery Address", "PO Number", "Total Amount", "Status", "Created At", "Notes"],
    "OrderItems": ["Order ID", "Product ID", "Product Name", "Quantity", "Price", "Selected Size", "Selected Color", "Custom Details"],
    "Products": ["Product ID", "Name", "Category", "Description", "Base Price", "Unit"]
  };
  
  for (var i = 0; i < sheets.length; i++) {
    var name = sheets[i];
    var s = ss.getSheetByName(name);
    if (!s) {
      s = ss.insertSheet(name);
      s.appendRow(headers[name]);
      s.getRange(1, 1, 1, headers[name].length).setFontWeight("bold").setBackground("#f3f4f6");
    }
  }
}

function getTableData(ss, sheetName) {
  var s = ss.getSheetByName(sheetName);
  var values = s.getDataRange().getValues();
  if (values.length <= 1) return [];
  
  var headers = values[0];
  var list = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c].replace(/\\s+/g, "")] = row[c];
    }
    list.push(obj);
  }
  return list;
}

function getOrdersWithItems(ss) {
  var orders = getTableData(ss, "Orders");
  var items = getTableData(ss, "OrderItems");
  
  return orders.map(function(order) {
    var orderId = order.OrderID || order["Order ID"];
    var orderItems = items.filter(function(item) {
      return (item.OrderID || item["Order ID"]) === orderId;
    }).map(function(item) {
      return {
        productId: item.ProductID || item["Product ID"],
        productName: item.ProductName || item["Product Name"],
        quantity: Number(item.Quantity),
        price: Number(item.Price),
        selectedSize: item.SelectedSize || item["Selected Size"] || "",
        selectedColor: item.SelectedColor || item["Selected Color"] || "",
        customDetails: parseCustomDetails(item.CustomDetails || item["Custom Details"])
      };
    });
    
    return {
      id: orderId,
      orderNumber: order.OrderNumber || order["Order Number"],
      companyName: order.CompanyName || order["Company Name"],
      contactEmail: order.ContactEmail || order["Contact Email"],
      contactPerson: order.ContactPerson || order["Contact Person"],
      deliveryAddress: order.DeliveryAddress || order["Delivery Address"],
      poNumber: order.PONumber || order["PO Number"] || "",
      totalAmount: Number(order.TotalAmount || order["Total Amount"]),
      status: order.Status || "Pending",
      createdAt: order.CreatedAt || order["Created At"],
      notes: order.Notes || "",
      items: orderItems
    };
  });
}

function parseCustomDetails(str) {
  if (!str) return {};
  try {
    return JSON.parse(str);
  } catch (e) {
    // Return key value pairs parsed from string format
    var obj = {};
    var pairs = str.split(", ");
    pairs.forEach(function(pair) {
      var parts = pair.split(": ");
      if (parts.length >= 2) {
        obj[parts[0]] = parts.slice(1).join(": ");
      }
    });
    return obj;
  }
}

function saveNewOrder(ss, order) {
  var ordersSheet = ss.getSheetByName("Orders");
  var itemsSheet = ss.getSheetByName("OrderItems");
  
  // Format custom details as a simple string or JSON for storage
  ordersSheet.appendRow([
    order.id,
    order.orderNumber,
    order.companyName,
    order.contactEmail,
    order.contactPerson,
    order.deliveryAddress,
    order.poNumber || "",
    order.totalAmount,
    order.status || "Pending",
    order.createdAt,
    order.notes || ""
  ]);
  
  order.items.forEach(function(item) {
    var detailsStr = "";
    if (item.customDetails) {
      detailsStr = JSON.stringify(item.customDetails);
    }
    
    itemsSheet.appendRow([
      order.id,
      item.productId,
      item.productName,
      item.quantity,
      item.price,
      item.selectedSize || "",
      item.selectedColor || "",
      detailsStr
    ]);
  });
  
  return { status: "success", orderId: order.id, orderNumber: order.orderNumber };
}

function getJsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white border border-black p-6 rounded-none space-y-6">
      <div className="flex items-center space-x-3 border-b border-black pb-4">
        <Database className="w-6 h-6 text-black" />
        <div>
          <h3 className="text-lg font-bold uppercase tracking-wide text-black">Google Sheets Connection</h3>
          <p className="text-xs text-gray-500 font-mono">App Script Integration Guide</p>
        </div>
      </div>

      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <p>
          You can use a real **Google Sheet** as your live B2B database. 
          When connected, any orders placed in this portal will instantly append to your Google Sheet!
        </p>

        <h4 className="font-bold text-black uppercase tracking-wider text-xs pt-2">Step-by-Step Setup:</h4>
        <ol className="list-decimal list-inside space-y-2 text-xs font-mono bg-gray-50 p-4 border border-gray-200">
          <li>Create a new Google Spreadsheet and name it <span className="font-bold">Room Print Orders</span>.</li>
          <li>In the menu bar, go to <span className="font-bold">Extensions &gt; Apps Script</span>.</li>
          <li>Delete the placeholder code <span className="text-gray-400">myFunction()</span>.</li>
          <li>Copy the script below and paste it into the editor.</li>
          <li>Click the <span className="font-bold">Save</span> icon (floppy disk).</li>
          <li>Click <span className="font-bold">Deploy &gt; New deployment</span>.</li>
          <li>Click the gear icon next to "Select type" and choose <span className="font-bold">Web app</span>.</li>
          <li>Under Web App settings, set:
            <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
              <li>Execute as: <span className="font-bold">Me (your-email)</span></li>
              <li>Who has access: <span className="font-bold">Anyone</span></li>
            </ul>
          </li>
          <li>Click <span className="font-bold text-white bg-black px-1">Deploy</span>, authorize Google, and copy the generated **Web App URL**.</li>
          <li>Go to the **Settings** tab above, paste the Web App URL, and test connection!</li>
        </ol>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center bg-black text-white px-4 py-2 text-xs uppercase font-mono">
          <span className="flex items-center gap-1.5 font-bold">
            <FileText className="w-3.5 h-3.5" /> Code.gs
          </span>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1 hover:text-gray-300 transition-colors focus:outline-none"
            title="Copy script code"
            id="copy-script-btn"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-400" />
                <span className="text-green-400">Copied!</span>
              </>
            ) : (
              <>
                <Clipboard className="w-3.5 h-3.5" />
                <span>Copy Code</span>
              </>
            )}
          </button>
        </div>
        <pre className="text-xs bg-gray-50 text-gray-800 p-4 rounded-none border border-gray-300 overflow-x-auto max-h-72 font-mono leading-relaxed">
          {appsScriptCode}
        </pre>
      </div>

      <div className="flex items-start gap-2.5 bg-gray-50 p-3.5 border border-black/10 text-xs">
        <HelpCircle className="w-4.5 h-4.5 text-black shrink-0 mt-0.5" />
        <p className="text-gray-600 leading-normal">
          <span className="font-bold text-black uppercase">Offline Fallback:</span> If no App Script Web App URL is configured, the application automatically persists all your products, company profiles, and orders inside your browser's <code className="bg-gray-100 px-1 border border-gray-300 rounded font-mono text-[10px]">localStorage</code>. Your work and data will be fully functional either way!
        </p>
      </div>
    </div>
  );
}
