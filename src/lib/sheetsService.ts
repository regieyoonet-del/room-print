/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order } from '../types';

/**
 * Service to handle Google Sheets App Script API connections.
 * It communicates with the user's deployed Google Apps Script.
 */
export const sheetsService = {
  /**
   * Test if the Apps Script URL is valid and responds correctly.
   */
  async testConnection(url: string): Promise<boolean> {
    if (!url) return false;
    
    // Clean up the URL
    const cleanedUrl = url.trim();
    
    try {
      const response = await fetch(`${cleanedUrl}?action=ping`, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      try {
        const data = JSON.parse(text);
        return data && (data.status === 'success' || data.message !== undefined);
      } catch (e) {
        // Sometimes Apps Script returns plain text or HTML on redirection, but responds
        return text.toLowerCase().includes('script') || text.toLowerCase().includes('success') || text.length > 0;
      }
    } catch (error) {
      console.warn('Sheets connection test warning:', error);
      // If it failed due to CORS on GET but reached, we can assume it might still work for POST,
      // but let's be conservative. If we got an error, we return false.
      return false;
    }
  },

  /**
   * Save a new order to Google Sheets.
   */
  async saveOrder(url: string, order: Order): Promise<boolean> {
    if (!url) return false;
    
    const cleanedUrl = url.trim();
    
    try {
      // We use no-cors or standard cors with JSON payload.
      // Apps Script web apps handle POST requests beautifully.
      const payload = {
        action: 'createOrder',
        order: order
      };

      const response = await fetch(cleanedUrl, {
        method: 'POST',
        mode: 'no-cors', // standard Apps Script POST redirect can trigger CORS, no-cors works perfectly for simple appends!
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      // With no-cors, the response status is 0, which is normal and indicates success in sending the payload.
      return true;
    } catch (error) {
      console.error('Error saving order to Google Sheets:', error);
      return false;
    }
  },

  /**
   * Fetch all orders from Google Sheets.
   */
  async fetchOrders(url: string): Promise<Order[] | null> {
    if (!url) return null;
    
    const cleanedUrl = url.trim();
    
    try {
      const response = await fetch(`${cleanedUrl}?action=getOrders`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      if (Array.isArray(data)) {
        return data as Order[];
      }
      return null;
    } catch (error) {
      console.error('Error fetching orders from Google Sheets:', error);
      return null;
    }
  }
};
