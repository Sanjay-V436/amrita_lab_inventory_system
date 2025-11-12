'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { PurchaseRecord } from '@/lib/data';
import { Timestamp } from 'firebase/firestore';

interface AddPurchaseRecordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddRecord: (newRecord: Omit<PurchaseRecord, 'id'>) => void;
}

export function AddPurchaseRecordModal({
  open,
  onOpenChange,
  onAddRecord,
}: AddPurchaseRecordModalProps) {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>();
  const [componentName, setComponentName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [supplier, setSupplier] = useState('');
  const [invoiceId, setInvoiceId] = useState('');

  const handleSaveRecord = () => {
    const quantityPurchased = parseInt(quantity, 10);

    if (
      !date ||
      !componentName.trim() ||
      isNaN(quantityPurchased) ||
      !supplier.trim() ||
      !invoiceId.trim()
    ) {
      toast({
        title: 'Invalid Input',
        description: 'Please fill out all fields with valid data.',
        variant: 'destructive',
      });
      return;
    }

    onAddRecord({
      date: Timestamp.fromDate(date),
      componentName,
      quantityPurchased,
      supplier,
      invoiceId,
    });

    toast({
      title: 'Record Added',
      description: `A new purchase record for ${componentName} has been added.`,
    });

    // Reset form and close modal
    setDate(undefined);
    setComponentName('');
    setQuantity('');
    setSupplier('');
    setInvoiceId('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Purchase Record</DialogTitle>
          <DialogDescription>
            Enter the details of the new purchase to add it to the log.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="date" className="text-right">
              Date
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={'outline'}
                  className={cn(
                    'w-full justify-start text-left font-normal col-span-3',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="component-name" className="text-right">
              Component
            </Label>
            <Input
              id="component-name"
              value={componentName}
              onChange={(e) => setComponentName(e.target.value)}
              className="col-span-3"
              placeholder="e.g. Arduino Uno"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="quantity" className="text-right">
              Quantity
            </Label>
            <Input
              id="quantity"
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="col-span-3"
              placeholder="e.g. 10"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="supplier" className="text-right">
              Supplier
            </Label>
            <Input
              id="supplier"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="col-span-3"
              placeholder="e.g. Robo India"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="invoice-id" className="text-right">
              Invoice ID
            </Label>
            <Input
              id="invoice-id"
              value={invoiceId}
              onChange={(e) => setInvoiceId(e.target.value)}
              className="col-span-3"
              placeholder="e.g. INV-2024-101"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleSaveRecord}>
            Save Record
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
