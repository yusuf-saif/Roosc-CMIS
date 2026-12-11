<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PortfolioAlertBroadcasted implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public string $category,
        public string $title,
        public string $message,
        public string $severity = 'info',
        public ?string $actionUrl = null
    ) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('roosc.portfolio'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'portfolio.alert';
    }
}
