<?php

namespace App\Notifications;

use App\Models\NonConformanceReport;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\BroadcastMessage;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class NcrRaisedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly NonConformanceReport $ncr) {}

    /**
     * Primary channel: database + Reverb broadcast (real-time in-app notification).
     * Secondary channel: Brevo transactional email for major/critical NCRs.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        $channels = ['database', 'broadcast'];

        if (in_array($this->ncr->severity, ['major', 'critical'], true)) {
            $channels[] = 'mail'; // Routed via Brevo mailer
        }

        return $channels;
    }

    public function toBroadcast(object $notifiable): BroadcastMessage
    {
        return new BroadcastMessage([
            'type' => 'ncr.raised',
            'ncr_id' => $this->ncr->id,
            'ncr_number' => $this->ncr->ncr_number,
            'severity' => $this->ncr->severity,
            'site_id' => $this->ncr->site_id,
            'target_closure_date' => $this->ncr->target_closure_date->toDateString(),
            'message' => "NCR {$this->ncr->ncr_number} ({$this->ncr->severity}) raised on site #{$this->ncr->site_id}.",
        ]);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'ncr.raised',
            'ncr_id' => $this->ncr->id,
            'ncr_number' => $this->ncr->ncr_number,
            'severity' => $this->ncr->severity,
            'site_id' => $this->ncr->site_id,
            'target_closure_date' => $this->ncr->target_closure_date->toDateString(),
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject("[ROOSC CMIS] Action Required: NCR {$this->ncr->ncr_number} Raised")
            ->line("A {$this->ncr->severity} Non-Conformance Report ({$this->ncr->ncr_number}) has been issued.")
            ->line("Defect: {$this->ncr->defect_description}")
            ->line("Target Closure Date: {$this->ncr->target_closure_date->toDateString()}")
            ->action('View NCR in CMIS Portal', url("/ncrs/{$this->ncr->id}"));
    }
}
