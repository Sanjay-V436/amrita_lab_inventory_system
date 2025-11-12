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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, Timestamp } from 'firebase/firestore';

interface DamageLogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  componentName: string;
  requestId: string;
  refId: string;
}

export function DamageLogModal({
  open,
  onOpenChange,
  componentName,
  requestId,
  refId,
}: DamageLogModalProps) {
  const [remarks, setRemarks] = useState('');
  const { toast } = useToast();
  const firestore = useFirestore();

  const handleLogDamage = () => {
    if (!firestore) return;
    
    const damageLogCollection = collection(firestore, `requests/${requestId}/damage_logs`);
    
    addDocumentNonBlocking(damageLogCollection, {
      componentName,
      remarks,
      loggedAt: Timestamp.now(),
      refId, // Also log refId for easier lookup if needed
    });

    toast({
      title: 'Damage Logged',
      description: `Damage for ${componentName} has been recorded.`,
      variant: 'default',
    });
    setRemarks('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Log Damage for {componentName}</DialogTitle>
          <DialogDescription>
            Please provide details about the damage for the component from
            request {refId}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid w-full gap-1.5">
            <Label htmlFor="remarks">Damage Remarks</Label>
            <Textarea
              id="remarks"
              placeholder="Describe the damage..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="button"
            onClick={handleLogDamage}
            disabled={!remarks.trim()}
          >
            Log Damage
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
