his is payment gateway i want to use I want to implement the payment gate..now I am going to send some documents read and digest it before we get to work PayWithAccount API Integration Process Document
Team Name: Group 18
 Business Name: FitMesh Gym & Wellness

Introduction
FitMesh Gym & Wellness is a fitness and wellness business operating in Nigeria. The gym provides physical fitness services such as gym access, group fitness classes, personal training sessions, and wellness programs to individuals and corporate clients.
Currently, FitMesh collects payments through a mix of cash and bank transfers. This leads to challenges such as delayed payment confirmation, manual reconciliation, missed renewals, and disputes caused by fake transfer alerts. These issues affect both the gym’s operations and the overall member experience.
FitMesh intends to integrate OnePipe’s Pay With Account (PWA) to enable fast, secure, and reliable bank-based payments that give real-time confirmation and reduce operational stress.

Integration Use-Case
FitMesh Gym intends to use Pay With Account (PWA) APIs for the following purposes:
Single payment collection for:


Daily gym passes


Monthly membership renewals (pay-as-you-go)


Class packages (e.g. yoga, spinning, aerobics)


Personal training sessions


One-off add-ons (locker access, merchandise, supplements)
Real-Life Gym Payment Flow (Single Payment)
This is how a normal payment happens at the gym using Single Payment:
A member walks into FitMesh Gym to pay for a service (for example, a monthly membership or a one-day pass).



The gym staff selects the service in the gym’s system.


A Pay With Account payment request is created for that service.


The member approves the payment from their bank account using their phone.


FitMesh Gym receives instant confirmation that the payment was successful.


The member is immediately granted access to the gym.


A digital receipt is automatically recorded for reference.


This process removes the need for cash, bank transfer screenshots, or waiting for alerts.



Recurring payment collection (subscription mandates) for:


Monthly membership plans (opt-in only)


Quarterly or annual membership plans


Corporate or staff wellness plans where automatic billing is required
Real-Life Gym Payment Flow (Subscription Payments)
Subscription payments are used for members who want their gym fees collected automatically.
Here is how it works:
A member agrees to a recurring payment plan (for example, ₦20,000 every month).


The member gives one-time approval for the recurring debit.


FitMesh Gym does not need to request payment every month.


On each billing date, the system automatically collects the fee.


FitMesh Gym receives confirmation for each successful payment.


The member’s access remains active as long as payments are successful.


This helps the gym avoid chasing members for renewals and ensures steady income.



How Pay With Account Works (Simple Explanation)
Pay With Account allows FitMesh Gym to collect payments directly from a customer’s bank account with the customer’s approval. Instead of asking customers to pay with cash or make bank transfers and show screenshots, the gym sends a payment request that the customer approves on their phone.
Once the customer approves the payment, the gym gets instant confirmation that the money has been debited. This removes issues like fake transfer alerts, delayed bank notifications, and manual checking of bank statements.
In simple terms, PayWithAccount helps the gym:
Confirm payments immediately


Reduce payment disputes


Make checkout faster and smoother


Keep clear records of all payments



Business Use-Case Integration Proposal
Proposed Payment Flow
FitMesh Gym will integrate Pay With Account into its membership system and front desk workflow to allow members to pay directly from their bank accounts with instant confirmation.
Single Payment Flow (Primary Use Case)
A member selects a gym service (daily pass, monthly renewal, class, or training session).


The gym system generates a payment request using Pay With Account.


The member approves the payment from their bank account.


Pay With Account confirms the debit instantly.


The gym system:


Activates the member’s access immediately


Issues a digital receipt


Logs the transaction automatically for reconciliation


This flow removes:
Cash handling


Fake transfer alerts


Manual bank statement checks



Recurring Payment Flow (Optional / Opt-In)
Some members may prefer automatic renewals for convenience.
The member voluntarily agrees to a recurring payment plan (monthly, quarterly, or yearly).


The member authorizes a subscription mandate.


Payments are automatically debited based on the agreed schedule.


The member receives notifications before each debit.


The gym receives instant confirmation and updates membership status automatically.


This flow is strictly optional and will only be used for members who explicitly consent.

Other Possible Payment Scenarios Considered
Corporate memberships: Companies paying for multiple employees under one plan.


Class bundles: One-time payment covering multiple future sessions.


Paused memberships: Member temporarily stops usage and resumes later.


Failed payment retries: Member retries payment if initial debit fails.



Commercials
Transaction fee: 1.35% capped at ₦2,000


Applied per successful debit


No charge for failed transactions



Development & Integration Flow
Phase
Activities
Where
Status
Consultative Engagement
Meet with FitMesh to understand gym operations and payment flows. Map out single and recurring payment journeys. Educate the business on PWA operational and technical processes.
Email / Slack / Calls
⏳ Pending
Onboarding on PWA Platform
FitMesh registers on Pay With Account (a OnePipe product). Completes KYC and uploads KYB documents. Account is reviewed and approved. API access is requested.
PWA Dashboard
⏳ Pending
API Access
OnePipe provides API walkthrough aligned with gym use cases. API access is approved. Postman collection is shared. Developers are granted API key access.
PWA Dashboard / OnePipe Console
⏳ Pending
Configuration
Configure FitMesh for single payments and optional subscriptions. Set transaction fees (1.35% capped at ₦2,000). Enable relevant services such as invoicing and notifications.
PWA Admin Dashboard / Console
⏳ Pending
Integration
Integrate PayWithAccount single payment flows into the gym system. Configure webhooks for real-time payment notifications and status updates.
APIs / PWA Dashboard
⏳ Pending
Pilot / Quarantine
Monitor transactions for one week. Review successful and failed payments. Confirm settlement accuracy and resolve issues.
PWA Admin Dashboard / OnePipe Console
⏳ Pending
Go-Live
Move integration to production. Continue monitoring payments and settlements.
PWA Console / Admin Dashboard
⏳ Pending



What Pay With Account Solves for FitMesh
Instant confirmation of payments


Elimination of fake transfer alerts


Reduced cash handling risks


Faster member check-in and renewals


Automated transaction records and reconciliation


Improved customer trust and experience



What PayWithAccount Does NOT Solve
Gym access control hardware (turnstiles, biometric scanners)


Class scheduling or attendance tracking


Refund logic (handled by gym policy)


Loyalty points or reward logic (managed by the gym system)


PayWithAccount focuses strictly on secure payment collection and confirmation, while other systems handle operations.

Conclusion
Integrating PayWithAccount provides FitMesh Gym with a reliable, bank-based payment solution that supports both one-time and recurring payments. By adopting this integration, the gym can significantly improve operational efficiency, reduce disputes, and offer members a faster and smoother payment experience. "I will send some json type code dont change anything this is how i want it to look like" 




POST
2. Request payment - single
https://api.onepipe.io/v2/transact
Send Invoice PWT

The Send Invoice service generates a virtual account for a single payment collection. This account can then be shared with the customer for settlement.

The type and secure fields in the auth object are set to null since this service allows transfers from any bank.

Other customer fields (firstname, surname) are optional for this service. They may be provided, but can also be left as empty strings ("")

The meta.type field must be "single_payment", which indicates this is a one-time virtual account.

An expires_in value must be specified (in minutes) to determine how long the virtual account remains active.

The skip_messaging field is a boolean that controls whether the system sends payment details to the customer via WhatsApp, email, or SMS:

false → Notifications will be sent.

true → No notifications will be sent.

HEADERS
Authorization
Bearer hSk84fnb2GeOVZ4JbUcu_ca608e4d33b2408e90b3a97157b581d7

Signature
3a2b58350e8068507e6b5bff106850a5

Content-Type
application/json

Body
raw (json)



{
    "request_ref": "111111111",
    "request_type": "send invoice",
    "auth": {
       "type": null,
        "secure": null,
        "auth_provider": "PaywithAccount"
    },
    "transaction": {
        "mock_mode": "Live",
        "transaction_ref": "998383938292",
        "transaction_desc": "Payment for invoicing service",
        "transaction_ref_parent": null,
        "amount": 12200,
        "customer": {
            "customer_ref": "2348022222222",
            "firstname": "Koko",
            "surname": "Below",
            "email": "kokobelow@gmail.com",
            "mobile_no": "2348022222222"
        },
        "meta": {
            "type":"single_payment",
            "expires_in": 30, //minutes
            "skip_messaging": false,
            "biller_code" : "000019"
        },
        "details": {}
    }
}


curl --location 'https://api.onepipe.io/v2/transact' \
--header 'Authorization: Bearer hSk84fnb2GeOVZ4JbUcu_ca608e4d33b2408e90b3a97157b581d7' \
--header 'Signature: 3a2b58350e8068507e6b5bff106850a5' \
--header 'Content-Type: application/json' \
--data-raw '
{
    "request_ref": "111111111",
    "request_type": "send invoice",
    "auth": {
       "type": null,
        "secure": null,
        "auth_provider": "PaywithAccount"
    },
    "transaction": {
        "mock_mode": "Live",
        "transaction_ref": "998383938292",
        "transaction_desc": "collect a payment",
        "transaction_ref_parent": null,
        "amount": 12200,
        "customer": {
            "customer_ref": "2348022221412",
            "firstname": "Ope",
            "surname": "Adeoye",
            "email": "opeadeoye@gmail.com",
            "mobile_no": "2348022221412"
        },
        "meta": {
            "type":"single_payment",
            "expires_in": 30, //minutes
            "suppress_messaging": false,
            "biller_code" : "000019"
        },
        "details": {}
    }
}'



POST
4. Request payment - subscription
https://api.onepipe.io/v2/transact
Send Invoice (subscription payment)

type: "bank.account" → ties the subscription to a specific customer bank account.

secure: contains the encrypted account details (e.g., {account_number};{cbn_bankcode} encrypted with TripleDES and your secret key)

auth_provider: "PaywithAccount".

Transaction Object
amount: the recurring amount to be debited at each cycle. Must be in kobo (e.g., 10500 = ₦105).

transaction_ref: unique reference for this subscription request.

transaction_desc: description of the subscription (free text).

customer_ref: must always be the 13-digit phone number starting with 234.

firstname, surname, email, mobile_no: optional; they can be populated or left as empty strings.

Meta Object
Defines the subscription plan:

type: "subscription" indicates this request is setting up a recurring debit.

repeat_frequency: how often the debit should occur (daily, weekly, monthly).

repeat_start_date: the date and time when the subscription debits should begin. Format: yyyy-MM-dd-hh-mm-ss.

repeat_end_date: the date and time when the subscription should automatically stop. Format: yyyy-MM-dd-hh-mm-ss.

biller_code: mandatory; identifies the biller on whose behalf the subscription is being set up.

Subscription Flow

Request Initiation

When you send a subscription request, the response you receive depends on the activation method agreed with the business (either first payment or transfer).

This first action serves as customer consent to allow recurring debits on their account.

First Payment (Virtual Account Route)

Every time a new subscription is initiated, a virtual account is generated.

The customer is required to make a transfer to this account for the first billing cycle (e.g., paying for the first month of a subscription).

Once this payment is received, the subscription becomes active.

Subsequent debits will then occur automatically from the customer’s linked account, according to the start date, end date, and repeat frequency defined in the request.

Transfer (Activation URL Route)

Alternatively, the response will include an activation_url.

You can either:

Display the content of the URL directly in your own platform (skipping external messaging), or

Send the URL to the customer via SMS, WhatsApp, or any other channel.

The customer follows the instructions and gives consent by sending a transfer (via NIBSS).

Once the transfer is completed and confirmed, the subscription is activated.

Future recurring debits then proceed automatically from the authorized account.

Subsequent Debits

After activation (via first payment or transfer), the system handles debits automatically:

Based on the repeat_frequency (daily, weekly, monthly, etc.).

Continuing until the repeat_end_date or when the subscription is cancelled.


JSON
{
    "request_ref": "111111111",
    "request_type": "send invoice",
    "auth": {
        "type": "bank.account",
        "secure": "z5wGtqxYQLBE9P414VxW/M06JT38iBf+2seyxg08CsZRB2eq/BVWsoRbK8mjuK87dNvZYML8cHviklA6K8T4xw==",
        "auth_provider": "PaywithAccount"
    },
    "transaction": {
        "mock_mode": "Live",
        "transaction_ref": "998383938292",
        "transaction_desc": "Setup a subscription",
        "transaction_ref_parent": null,
        "amount": 10500,
        "customer": {
            "customer_ref": "2348022222222",
            "firstname": "Koko",
            "surname": "Below",
            "email": "kokobelow@gmail.com",
            "mobile_no": "2348022222222"
        },
        "meta": {
            "type":"subscription",
            "repeat_frequency":"daily",
            "repeat_start_date":"2025-04-09-08-00-00",//yyyy-MM-dd-hh-mm-ss
            "repeat_end_date":"2025-04-10-08-00-00",//yyyy-MM-dd-hh-mm-ss
            "biller_code" : "000019"
        },
        "details": {}
    }
}

Example successful request 
curl --location 'https://api.onepipe.io/v2/transact' \
--header 'Authorization: Bearer hSk84fnb2GeOVZ4JbUcu_ca608e4d33b2408e90b3a97157b581d7' \
--header 'Signature: 3a2b58350e8068507e6b5bff106850a5' \
--header 'Content-Type: application/json' \
--data-raw '{
    "request_ref": "111111111",
    "request_type": "send invoice",
    "auth": {
        "type": "bank.account",
        "secure": "z5wGtqxYQLBE9P414VxW/M06JT38iBf+2seyxg08CsZRB2eq/BVWsoRbK8mjuK87dNvZYML8cHviklA6K8T4xw==",
        "auth_provider": "PaywithAccount"
    },
    "transaction": {
        "mock_mode": "Live",
        "transaction_ref": "998383938292",
        "transaction_desc": "Setup a subscription",
        "transaction_ref_parent": null,
        "amount": 10500,
        "customer": {
            "customer_ref": "2348022222222",
            "firstname": "Koko",
            "surname": "Below",
            "email": "kokobelow@gmail.com",
            "mobile_no": "2348022222222"
        },
        "meta": {
            "type":"subscription",
            "repeat_frequency":"daily",
            "repeat_start_date":"2025-04-09-08-00-00",//yyyy-MM-dd-hh-mm-ss
            "repeat_end_date":"2025-04-10-08-00-00",//yyyy-MM-dd-hh-mm-ss
            "biller_code" : "000019"
        },
        "details": {}
    }
}'

Example response 
{
  "status": "Processing",
  "message": "Kindly follow the instructions sent to you via SMS and Email to complete payment",
  "data": {
    "provider_response_code": "00",
    "provider": "PaywithAccount",
    "errors": null,
    "error": null,
    "provider_response": {
      "reference": "RC1544159/1557/0008642484",
      "account_number": "6234784766",
      "currency_code": "NGN",
      "customer_email": "opeadeoye@gmail.com",
      "bank_code": "070",
      "status": "REQUESTED",
      "created_on": "2025-07-30 14:19:43",
      "meta": {
        "payment_id": 17224,
        "virtual_account_name": "PWT - Demo Business",
        "virtual_account_number": "4565048125",
        "virtual_account_bank_name": "Fidelity",
        "virtual_account_bank_code": "070",
        "virtual_account_status": "active",
        "virtual_account_expiry_date": "2025-07-31 15:19:00",
        "ussd_code": null,
        "existing_subscription": false,
        "activation_url": null
      }
    },
    "client_info": {
      "name": null,
      "id": null,
      "bank_cbn_code": null,
      "bank_name": null,
      "console_url": null,
      "js_background_image": null,
      "css_url": null,
      "logo_url": null,
      "footer_text": null,
      "show_options_icon": false,
      "paginate": false,
      "paginate_count": 0,
      "options": null,
      "merchant": null,
      "colors": null,
      "meta": null
    }
  }
}



POST
First Payment Notification - Webhook
Body
raw (json)

{
  "requester": "NIBSS",
  "mock_mode": "Live",
  "details": {
    "meta": {
      "type": "subscription",
      "amount": 10000,
      "product": null,
      "biller_code": "001206",
      "custom_fields": "[{\"key\":\"purpose\",\"value\":\"first-payment\"},{\"key\":\"channel\",\"value\":\"mobile-app\"},{\"key\":\"membershipPlan\",\"value\":\"Standard\"},{\"key\":\"membershipPlanAmount\",\"value\":0},{\"key\":\"membershipPlanFrequency\",\"value\":\"weekly\"},{\"key\":\"nin\",\"value\":\"encrypted-nin\"}]",
      "repeat_end_date": "2029-12-12-00-00-00",
      "repeat_frequency": "weekly",
      "subscription_status": "active",
      "pwt_skip_disburse": true,
      "cr_account": null,
      "cr_bank_code": null,
      "originator_cbn_code": "bank-code",
      "originator_account_name": "Account-name",
      "originator_account_number": "account-number",
      "reference": "000004251205121418480869630634",
      "transaction_ref": null,
      "provider_auth_token": "account-number;bank-code",
      "payment_id": "41932",
      "payment_type": "subscription",
      "event_type": "active",
      "account_number": "account-number",
      "bank_code": "bank-code",
      "timestamp": "2025-12-05 11:14:33",
      "referrer": null,
      "pwt_item_code": 31951,
      "skip_email": true,
      "skip_sms": true
    },
    "amount": 10000,
    "status": "Successful",
    "provider": "PaywithAccount",
    "customer_ref": "account-number",
    "customer_email": "",
    "customer_firstname": "",
    "customer_surname": "",
    "customer_mobile_no": "23490121232322323",
    "transaction_ref": "DD-SUB-6oYfxZbvVgouqcl_be4f9261",
    "transaction_desc": "Subscription notification",
    "transaction_type": "activate_mandate",
    "data": {
      "id": 315800,
      "type": "subscription",
      "timestamp": "2025-12-05 11:14:33",
      "data": {
        "id": 41932,
        "amount": "100.00",
        "reference": "DD-SUB-6oYfxZbvVgouqcl",
        "status": "active",
        "start_date": "2025-12-06",
        "end_date": "2029-12-12",
        "frequency": "weekly",
        "activating_transaction": {
          "id": 181296,
          "reference": "000004251205121418480869630634",
          "transaction_ref": null,
          "originator_bank_code": "bank-code",
          "originator_account_number": "account-number",
          "originator_account_name": "Account-name"
        }
      }
    }
  },
  "app_info": {
    "app_code": "PAYP396648"
  },
  "request_type": "transaction_notification"
}



POST
11.1 Cancel Sub
https://api.onepipe.io/v2/transact
HEADERS
Authorization
Bearer hSk84fnb2GeOVZ4JbUcu_ca608e4d33b2408e90b3a97157b581d7

Signature
3a2b58350e8068507e6b5bff106850a5

Content-Type
application/json

Body
raw (json)

{
    "request_ref": "111111111",
    "request_type": "Cancel Mandate",
    "auth": {
        "type": null,
        "secure": null,
        "auth_provider": "PaywithAccount"
    },
    "transaction": {
        "mock_mode": "Inspect",
        "transaction_ref": "998383938292",
        "transaction_desc": "Cancel Mandate",
        "transaction_ref_parent": null,
        "amount": 0,
        "customer": {
            "customer_ref": "2348022222222",
            "firstname": "Koko",
            "surname": "Below",
            "email": "kokobelow@gmail.com",
            "mobile_no": "2348022222222"
        },
        "meta": {
            "payment_id": "4121",
            "biller_code": "000019"
        },
        "details": {}
    }
}