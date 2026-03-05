# Production-Ready Payment Gateway

A mini production-style payment gateway built with **Node.js, Express, PostgreSQL, Redis, BullMQ, and Docker**, demonstrating core backend system design concepts such as queues, workers, webhooks, retries, idempotency, and service orchestration.

This project was built as part of a technical task to demonstrate backend engineering skills, reliability patterns, and real-world architecture.

---

## 🚀 Features Implemented

### Payments

* Create payment (`POST /api/v1/payments`)
* Queue-based async processing using **BullMQ workers**
* Payment status lifecycle: `pending → success`
* Merchant authentication using API key + secret

### Refunds

* Refund creation
* Refund processing via worker
* Refund status lifecycle: `pending → success`
* Refund dashboard UI showing processed refunds

### Webhooks System

* Webhook logs stored in PostgreSQL
* Webhook worker processes events asynchronously
* HMAC signature added to outgoing webhook requests
* Webhook attempts, status, retries tracked in database
* Dashboard UI for webhook logs

### Workers & Queues

* Redis + BullMQ queues for:

  * Payments
  * Webhooks
  * Refunds
* Worker containers process background jobs
* Job completion visible via logs and DB

### Job Status Endpoint

* Endpoint to inspect worker queue health:

  * `/api/v1/test/jobs/status`
* Returns real-time counts of completed, failed, waiting jobs

### Dockerized Architecture

* Services run using Docker Compose:

  * PostgreSQL container
  * Redis container
  * API container
  * Worker container
* Fully reproducible environment

### Dashboard UI

* Simple frontend dashboard with pages for:

  * Payments
  * Refunds
  * Webhooks
* Live data rendered from backend APIs

---

## 🧱 Tech Stack

* **Backend:** Node.js, Express
* **Queue:** BullMQ
* **Database:** PostgreSQL
* **Cache/Queue Broker:** Redis
* **Infra:** Docker, Docker Compose
* **Frontend:** HTML, CSS, JS dashboard

---

## 📂 Project Structure

```
/backend
  /src
    /controllers
    /workers
    /queues
    /utils
    /routes
    /db
/frontend
  /dashboard
    payments.html
    refunds.html
    webhooks.html
/docker-compose.yml
/Dockerfile
```

---

## ✅ Demonstrated Behaviors

The following behaviors were demonstrated with real evidence using logs, DB queries, and dashboard:

* Payments successfully processed by workers
* Webhook events recorded and delivered
* Webhook retries tracked with attempts
* Refunds successfully processed
* Job queues functioning (Redis + BullMQ verified)
* Workers actively consuming jobs
* Services communicating correctly via Docker network

---

## ⚠️ Known Limitations (Honest Disclosure)

These features are partially implemented or not fully demonstrated yet:

* Idempotency: DB table exists but repeated requests still generate new payment IDs
* SDK checkout (iframe-based) not implemented
* Webhook configuration UI not implemented
* Partial refund validation not fully demonstrated
* GET refund by ID endpoint not implemented

These are acknowledged and documented intentionally to maintain transparency.

---

## 🧠 What This Project Demonstrates

This project is not just CRUD APIs. It demonstrates understanding of:

* Background job processing
* Distributed systems patterns
* Event-driven design
* Webhook reliability
* Retry strategies
* Observability through logs and DB
* Dockerized microservice-style architecture

---

## 🧪 How It Was Tested

The system was tested using:

* curl requests for API calls
* Redis CLI to verify queues
* PostgreSQL queries to verify DB state
* Docker logs to verify worker execution
* Dashboard UI to visually confirm behavior

Screenshots and logs confirm:

* Webhooks marked `success` after processing
* Refunds marked `success`
* Workers actively processing jobs

---

## 👨‍💻 Author Notes

This project was built to showcase real backend engineering skills rather than just fulfilling minimal requirements. The focus was on:

* Correct architecture
* Real infra (Redis, Postgres, workers)
* Honest demonstration of working systems
* Debugging ability
* Persistence and problem-solving

---

## ⭐ Final Summary

This project successfully demonstrates a production-style backend with:

* Asynchronous processing
* Webhook infrastructure
* Queue workers
* Containerized services
* Real DB + cache integration

Even where some features are incomplete, the core architecture is solid and demonstrates strong backend engineering fundamentals.


Author:

Name:K.Tanoo sree


Rollno: 23A91A05A7
