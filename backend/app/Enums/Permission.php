<?php

namespace App\Enums;

/** Droits du tableau de bord (cahier des charges §7). Mêmes noms que dans admin/src/lib/rules.js. */
enum Permission: string
{
    case EditRequests = 'requests.edit';
    case SeeSignature = 'requests.signature';
    case EditBookings = 'bookings.edit';
    case EditPlanning = 'planning.edit';
    case ViewPayments = 'payments.view';
    case EditPayments = 'payments.edit';
    case ViewRefunds = 'refunds.view';
    case ProposeRefunds = 'refunds.propose';
    case ValidateRefunds = 'refunds.validate';
    case ExecuteRefunds = 'refunds.execute';
    case EditCustomers = 'customers.edit';
    case EditSubscriptions = 'subscriptions.edit';
    case EditListings = 'listings.edit';
    case EditVehicles = 'vehicles.edit';
    case EditPricing = 'pricing.edit';
    case ViewPartners = 'partners.view';
    case EditPartners = 'partners.edit';
    case EditJobs = 'jobs.edit';
    case EditContent = 'content.edit';
    case ViewExports = 'exports.view';
    case ExportAccounting = 'exports.accounting';
    case ExportRequests = 'exports.requests';
    case ExportApplications = 'exports.applications';
    case Administer = 'admin.edit';
}
