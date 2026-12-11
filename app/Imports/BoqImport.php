<?php

namespace App\Imports;

use App\Models\BoqBill;
use App\Models\BoqItem;
use App\Models\Contract;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class BoqImport implements ToCollection, WithHeadingRow
{
    public int $importedCount = 0;

    public function __construct(
        protected Contract $contract,
        protected bool $isVariation = false
    ) {}

    public function collection(Collection $rows): void
    {
        $cleanRows = $rows->filter(function ($row) {
            return !empty(trim((string) ($row['item_code'] ?? '')))
                && !empty(trim((string) ($row['description'] ?? '')));
        })->values();

        if ($cleanRows->isEmpty()) {
            throw ValidationException::withMessages([
                'file' => 'The uploaded Excel sheet contains no valid BOQ line items. Ensure columns: bill_number, bill_title, item_code, description, unit, quantity, unit_rate.',
            ]);
        }

        foreach ($cleanRows as $index => $row) {
            $rowNumber = $index + 2;
            $validator = Validator::make($row->toArray(), [
                'bill_number' => ['nullable', 'string', 'max:20'],
                'bill_title' => ['nullable', 'string', 'max:255'],
                'item_code' => ['required', 'string', 'max:30'],
                'description' => ['required', 'string'],
                'unit' => ['required', 'string', 'max:20'],
                'quantity' => ['required', 'numeric', 'min:0.001'],
                'unit_rate' => ['required', 'numeric', 'min:0'],
            ]);

            if ($validator->fails()) {
                throw ValidationException::withMessages([
                    'file' => "Row {$rowNumber} validation failed: " . implode(' ', $validator->errors()->all()),
                ]);
            }
        }

        DB::transaction(function () use ($cleanRows) {
            $billSort = (int) $this->contract->boqBills()->max('sort_order');

            foreach ($cleanRows as $row) {
                $billNumber = trim((string) ($row['bill_number'] ?? 'BILL-01'));
                $billTitle = trim((string) ($row['bill_title'] ?? 'General & Civil Works'));

                $bill = BoqBill::firstOrCreate(
                    [
                        'contract_id' => $this->contract->id,
                        'bill_number' => $billNumber,
                    ],
                    [
                        'title' => $billTitle,
                        'sort_order' => ++$billSort,
                    ]
                );

                $qty = round((float) $row['quantity'], 3);
                $rate = round((float) $row['unit_rate'], 2);
                $amount = round($qty * $rate, 2);

                $existing = BoqItem::where('contract_id', $this->contract->id)
                    ->where('item_code', trim((string) $row['item_code']))
                    ->first();

                if ($existing) {
                    $existing->update([
                        'boq_bill_id' => $bill->id,
                        'description' => trim((string) $row['description']),
                        'unit' => trim((string) $row['unit']),
                        'revised_quantity' => $qty,
                        'unit_rate' => $rate,
                        'revised_amount' => $amount,
                        'is_variation_item' => $this->isVariation || $existing->is_variation_item,
                    ]);
                } else {
                    BoqItem::create([
                        'boq_bill_id' => $bill->id,
                        'contract_id' => $this->contract->id,
                        'item_code' => trim((string) $row['item_code']),
                        'description' => trim((string) $row['description']),
                        'unit' => trim((string) $row['unit']),
                        'baseline_quantity' => $this->isVariation ? 0 : $qty,
                        'revised_quantity' => $qty,
                        'unit_rate' => $rate,
                        'baseline_amount' => $this->isVariation ? 0 : $amount,
                        'revised_amount' => $amount,
                        'is_variation_item' => $this->isVariation,
                    ]);
                }

                $this->importedCount++;
            }

            $revisedSum = (float) $this->contract->boqItems()->sum('revised_amount');
            $baselineSum = (float) $this->contract->boqItems()->sum('baseline_amount');

            $updates = ['revised_contract_sum' => $revisedSum];
            if (!$this->isVariation && $baselineSum > 0) {
                $updates['original_contract_sum'] = $baselineSum;
            }

            $this->contract->update($updates);
        });
    }
}
