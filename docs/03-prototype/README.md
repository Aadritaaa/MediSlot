# Low-Fidelity UI Prototype Guide

This directory holds low-fidelity static HTML wireframe mock-ups for core workflows in the MediSlot Clinic Appointment and Billing Management System.

## Wireframe Inventory
1. `login.html`: Receptionist / Administrative staff authentication screen.
2. `dashboard.html`: Main clinic operations control center with KPI metric summaries, fast navigation, and current day schedule list.
3. `book-appointment.html`: 4-step guided booking workflow demonstrating patient selection, doctor specialty filtering, calendar date picking, and dynamic time slot grids.
4. `invoice.html`: Consultation billing view demonstrating the Strategy pattern (discount policy selection) and Adapter pattern (mock payment gateway processing trigger).

## User Flow Walkthrough
1. **Login**: Staff member authenticates -> forwarded to **Dashboard**.
2. **Operations Dashboard**: Staff can search returning patients or register new patients, inspect doctor availability, or proceed to **Book Appointment**.
3. **Appointment Booking**: Staff picks patient and doctor, selects target date, views live available slots (booked slots visibly strikethrough), and confirms.
4. **Billing & Settlement**: Once consultation is completed, staff navigates to **Invoice**, picks a discount policy, views the net total, and executes payment settlement.
