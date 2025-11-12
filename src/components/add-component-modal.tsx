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
import type { Component } from '@/lib/data';

interface AddComponentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddComponent: (newComponent: Omit<Component, 'id'>) => void;
}

export function AddComponentModal({
  open,
  onOpenChange,
  onAddComponent,
}: AddComponentModalProps) {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [totalQuantity, setTotalQuantity] = useState('');
  const [availableStock, setAvailableStock] = useState('');

  const handleSaveComponent = () => {
    const totalQty = parseInt(totalQuantity, 10);
    const availableQty = parseInt(availableStock, 10);

    if (!name.trim() || isNaN(totalQty) || isNaN(availableQty)) {
      toast({
        title: 'Invalid Input',
        description: 'Please fill out all fields with valid numbers.',
        variant: 'destructive',
      });
      return;
    }
    
    if (availableQty > totalQty) {
      toast({
        title: 'Invalid Stock',
        description: 'Available stock cannot be greater than total quantity.',
        variant: 'destructive',
      });
      return;
    }

    onAddComponent({
      name,
      totalQuantity: totalQty,
      availableStock: availableQty,
    });
    
    toast({
      title: 'Component Added',
      description: `${name} has been added to the inventory.`,
    });
    
    // Reset form and close modal
    setName('');
    setTotalQuantity('');
    setAvailableStock('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Component</DialogTitle>
          <DialogDescription>
            Enter the details of the new component to add it to the inventory.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
              placeholder="e.g. Arduino Uno"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="total-quantity" className="text-right">
              Total Quantity
            </Label>
            <Input
              id="total-quantity"
              type="number"
              value={totalQuantity}
              onChange={(e) => setTotalQuantity(e.target.value)}
              className="col-span-3"
              placeholder="e.g. 30"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="available-stock" className="text-right">
              Available Stock
            </Label>
            <Input
              id="available-stock"
              type="number"
              value={availableStock}
              onChange={(e) => setAvailableStock(e.target.value)}
              className="col-span-3"
              placeholder="e.g. 25"
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </DialogClose>
          <Button type="button" onClick={handleSaveComponent}>
            Save Component
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
