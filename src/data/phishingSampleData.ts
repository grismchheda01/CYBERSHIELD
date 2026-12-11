export interface SampleEmail {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  date: string;
  preview: string;
  content: string;
  urls: string[];
  attachment?: string;
}

export const SCANNING_STAGES = [
  'Initializing Security Scanner.',
  'Fetching Sample Emails.',
  'Analyzing Email Content.',
  'Checking Sender Information.',
  'Detecting Suspicious URLs.',
  'Evaluating Threat Indicators.',
  'Generating Security Report.',
] as const;

export const SAMPLE_INBOX_EMAILS: SampleEmail[] = [
  // ================= SAFE EMAILS (5) =================
  {
    id: 'email-01',
    senderName: 'Prof. Elena Vance',
    senderEmail: 'e.vance@northbridge.edu',
    subject: 'CS-402 Lab 4 Assignment Notification & Rubric Update',
    date: 'Dec 01, 2026 · 09:15 AM',
    preview: 'Hello class, the updated grading rubric for Network Security Lab 4 is now available...',
    content:
      'Hello class,\n\nThe updated grading rubric and submission checklist for CS-402 Network Security Lab 4 are now available on the university learning portal.\n\nPlease upload your packet capture summary PDF before Friday at 11:59 PM. Let me know during Thursday office hours if you have any questions regarding the firewall rule exercises.\n\nBest regards,\nProf. Elena Vance\nDepartment of Computer Science',
    urls: ['https://portal.northbridge.edu/courses/cs402/lab4'],
  },
  {
    id: 'email-02',
    senderName: 'Campus Workspace Security',
    senderEmail: 'security-noreply@northbridge.edu',
    subject: 'Google Account Security Notification: New Sign-In Verified',
    date: 'Dec 01, 2026 · 08:42 AM',
    preview: 'A new sign-in to your university Google Workspace account was verified on Linux Chrome...',
    content:
      'Hello Student,\n\nWe noticed a new sign-in to your university Google Workspace account from Chrome on Ubuntu Desktop. If this was you, no further action is needed.\n\nYou can review your recent device activity anytime in your official campus security settings.\n\nSincerely,\nNorthbridge IT Security Team',
    urls: ['https://myaccount.northbridge.edu/security-activity'],
  },
  {
    id: 'email-03',
    senderName: 'NorthStar Books',
    senderEmail: 'orders@northstarbooks.com',
    subject: 'Shopping Order Confirmation #NS-84921',
    date: 'Nov 30, 2026 · 06:20 PM',
    preview: 'Thank you for your textbook order! Your shipment is scheduled to arrive Thursday...',
    content:
      'Hi there,\n\nThank you for shopping with NorthStar Books. Your order #NS-84921 for "Applied Cryptography & Network Defense" has been confirmed and packed.\n\nEstimated Delivery: Thursday, Dec 03, 2026\nOrder Total: $48.50 (Paid via Visa ending in 4120)\n\nYou can view your invoice and tracking status from your order history page.\n\nWarm regards,\nNorthStar Books Customer Care',
    urls: ['https://www.northstarbooks.com/orders/NS-84921'],
  },
  {
    id: 'email-04',
    senderName: 'Maya Patel',
    senderEmail: 'maya.patel@northbridge.edu',
    subject: "Maya's Birthday Dinner Invitation — This Saturday!",
    date: 'Nov 30, 2026 · 03:05 PM',
    preview: 'Hey! I am hosting a small dinner at Cedar Bistro this Saturday at 7 PM...',
    content:
      'Hey!\n\nI am hosting a small birthday dinner at Cedar Bistro this Saturday evening at 7:00 PM and would love for you to join us.\n\nThere is no need to bring anything—just let me know by Thursday night so I can finalize the table reservation.\n\nSee you on campus tomorrow!\nMaya',
    urls: [],
  },
  {
    id: 'email-05',
    senderName: 'Summit Credit Union',
    senderEmail: 'statements@summitcreditunion.com',
    subject: 'Bank Transaction Notification: Monthly Statement Ready',
    date: 'Nov 29, 2026 · 10:12 AM',
    preview: 'Your November checking summary and direct deposit receipt are available inside online banking...',
    content:
      'Dear Member,\n\nYour November 2026 account statement and direct deposit confirmation ($620.00 Campus Lab Assistantship) are ready for viewing.\n\nFor your security, Summit Credit Union never asks for your PIN, password, or one-time codes by email. Sign in directly through our official website or mobile app to review your statement.\n\nThank you for banking with Summit Credit Union.',
    urls: ['https://www.summitcreditunion.com/statements'],
  },

  // ================= SUSPICIOUS EMAILS (5) =================
  {
    id: 'email-06',
    senderName: 'Cloud Drive Helpdesk',
    senderEmail: 'verify-desk@cloud-portal-assist.net',
    subject: 'Unexpected Account Verification Required for Shared Drive',
    date: 'Dec 01, 2026 · 10:04 AM',
    preview: 'An unexpected account verification check has been requested for your external folder access...',
    content:
      'Hello,\n\nAn unexpected account verification step is pending on your external cloud workspace profile. Please review your verification status soon so your shared project folder remains accessible.\n\nVisit the verification portal below to confirm your active email address:\nhttps://cloud-portal-assist.net/confirm-access',
    urls: ['https://cloud-portal-assist.net/confirm-access'],
  },
  {
    id: 'email-07',
    senderName: 'External HR Records',
    senderEmail: 'records-team@staff-benefits-mail.biz',
    subject: 'Updated Student Stipend Policy — Attachment Enclosed',
    date: 'Nov 30, 2026 · 04:48 PM',
    preview: 'Please open the attached macro spreadsheet to review your Q4 stipend adjustment...',
    content:
      'Greetings,\n\nPlease download and open the attached document (Stipend_Adjustment_2026.xlsm) to review the revised stipend schedule. If prompted by your spreadsheet viewer, enable macro content to load the embedded calculation sheet.\n\nRegards,\nExternal HR Distribution',
    urls: [],
    attachment: 'Stipend_Adjustment_2026.xlsm',
  },
  {
    id: 'email-08',
    senderName: 'MegaFlash Outlet',
    senderEmail: 'offers@megaflash-outlet.xyz',
    subject: 'Unfamiliar Promotional Offer: 85% Off Laptops Today Only',
    date: 'Nov 30, 2026 · 01:30 PM',
    preview: 'Claim your exclusive student electronics discount code on our partner outlet...',
    content:
      'Special Partner Offer!\n\nYou have been selected for an exclusive 85% clearance promotion on laptops and accessories from an unverified partner storefront.\n\nView the promotional voucher page:\nhttps://megaflash-outlet.xyz/promo-voucher',
    urls: ['https://megaflash-outlet.xyz/promo-voucher'],
  },
  {
    id: 'email-09',
    senderName: 'FastTrack Dispatch',
    senderEmail: 'updates@fasttrack-dispatch.info',
    subject: 'Shipment Routing Update — Open Shortened Tracking Link',
    date: 'Nov 29, 2026 · 05:17 PM',
    preview: 'Your shipment route has changed. Use the shortened link below to inspect the new drop point...',
    content:
      'Customer Notice,\n\nYour parcel routing status was updated by a regional courier hub. Please open the shortened tracking link below to review the delivery route and confirm drop-off instructions:\n\nhttps://bit.ly/3xTrackPkg99\n\nFastTrack Dispatch Team',
    urls: ['https://bit.ly/3xTrackPkg99'],
  },
  {
    id: 'email-10',
    senderName: 'Billing Resolution Center',
    senderEmail: 'billing@pay-notify-center.net',
    subject: 'Unusual Payment Notification: $249.00 Annual Renewal Pending',
    date: 'Nov 29, 2026 · 11:25 AM',
    preview: 'An unusual automatic charge of $249.00 has been queued on your billing profile...',
    content:
      'Billing Alert,\n\nAn unusual payment of $249.00 for Cloud Suite Pro Annual Plan is currently queued for processing. If you did not authorize this renewal, review the billing ticket below promptly.\n\nInspect Billing Ticket:\nhttp://pay-notify-center.net/cancel-invoice',
    urls: ['http://pay-notify-center.net/cancel-invoice'],
  },

  // ================= PHISHING EMAILS (5) =================
  {
    id: 'email-11',
    senderName: 'Summit Bank Alert Center',
    senderEmail: 'security@summit-bank-verify-secure.com',
    subject: 'URGENT: Your Bank Account Will Be Blocked',
    date: 'Dec 01, 2026 · 10:32 AM',
    preview: 'Immediate action required! Your bank account will be blocked within 24 hours unless you verify...',
    content:
      'URGENT SECURITY WARNING!\n\nSuspicious activity was detected on your checking profile. Your bank account will be blocked permanently within 24 hours unless you verify your identity immediately.\n\nClick the secure verification link below and enter your online banking password, PIN, and 6-digit OTP code to prevent account suspension:\nhttp://summit-bank-verify-secure.com/login-restore\n\nFailure to act now will result in immediate account lock.',
    urls: ['http://summit-bank-verify-secure.com/login-restore'],
  },
  {
    id: 'email-12',
    senderName: 'International Lottery Board',
    senderEmail: 'claims@mega-lottery-payout.win',
    subject: 'Congratulations! You Won a Lottery Prize of $750,000',
    date: 'Dec 01, 2026 · 07:55 AM',
    preview: 'CONGRATULATIONS! Your email address was drawn as the grand winner of $750,000...',
    content:
      'CONGRATULATIONS WINNER!\n\nYou won a lottery cash prize of $750,000.00 in the International Digital Sweepstakes! To claim your prize immediately before the 12-hour deadline expires, submit your full bank details, home address, and processing fee confirmation at:\nhttp://mega-lottery-payout.win/claim-reward\n\nAct now to release your prize payout!',
    urls: ['http://mega-lottery-payout.win/claim-reward'],
  },
  {
    id: 'email-13',
    senderName: 'Account Security Support',
    senderEmail: 'support@acc0unt-verify-portal.com',
    subject: 'Verify Your Account Immediately or Lose Access',
    date: 'Nov 30, 2026 · 09:40 PM',
    preview: 'Final warning: your account is scheduled for suspension. Verify your password and OTP now...',
    content:
      'FINAL WARNING: Account Suspension Imminent\n\nYour email account will be suspended and deactivated today due to failed compliance verification. You must verify your account immediately to retain your messages and files.\n\nSign in below and confirm your current password and one-time passcode (OTP):\nhttps://acc0unt-verify-portal.com/reverify-login',
    urls: ['https://acc0unt-verify-portal.com/reverify-login'],
  },
  {
    id: 'email-14',
    senderName: 'Express Parcel Redelivery',
    senderEmail: 'courier@parcel-redelivery-fee.top',
    subject: 'Your Package Delivery Has Failed — Confirm Card Now',
    date: 'Nov 30, 2026 · 02:18 PM',
    preview: 'Your package delivery has failed due to an incomplete address. Pay a $2.95 redelivery fee...',
    content:
      'Courier Delivery Alert,\n\nYour package delivery has failed today because of an incomplete street address. Your parcel will be returned within 24 hours unless you confirm your address and enter your credit card details for a $2.95 redelivery fee.\n\nComplete redelivery immediately:\nhttps://tinyurl.com/parcel-fee-redeliver',
    urls: ['https://tinyurl.com/parcel-fee-redeliver'],
  },
  {
    id: 'email-15',
    senderName: 'Campus IT Password Desk',
    senderEmail: 'admin@northbridge-passw0rd-reset.com',
    subject: 'Urgent Password Reset Required — Immediate Action Needed',
    date: 'Nov 29, 2026 · 08:11 PM',
    preview: 'Your campus password has expired. Enter your current password and OTP within 2 hours...',
    content:
      'URGENT IT NOTICE:\n\nAn urgent password reset is required for all student accounts today. Accounts that are not updated immediately will be locked and suspended.\n\nClick the link below and enter your current password, username, and OTP token to avoid lockout:\nhttp://northbridge-passw0rd-reset.com/reset-credentials',
    urls: ['http://northbridge-passw0rd-reset.com/reset-credentials'],
    attachment: 'Password_Reset_Form.html',
  },
];
