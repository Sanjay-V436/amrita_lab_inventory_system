'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';
import { useCollection, useFirestore } from '@/firebase';
import { collection, doc, writeBatch, Timestamp, increment } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import type { Component, StudentRequest } from '@/lib/data';
import { useRouter } from 'next/navigation';

export function IssueForm({ request }: { request: StudentRequest }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();
  
  const componentsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'inventory') : null),
    [firestore]
  );
  const { data: inventory, isLoading: isInventoryLoading } = useCollection<Component>(componentsCollection);

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (request) {
      const initialCheckedState = request.components.reduce((acc, comp) => {
        acc[comp.componentId] = false;
        return acc;
      }, {} as Record<string, boolean>);
      setCheckedItems(initialCheckedState);
    }
  }, [request]);

  const handleCheckboxChange = (componentId: string, isChecked: boolean) => {
    setCheckedItems((prev) => ({ ...prev, [componentId]: isChecked }));
  };

  const allItemsChecked = useMemo(() => {
    if (!request) return false;
    return request.components.every((c) => checkedItems[c.componentId]);
  }, [request, checkedItems]);

  const handleIssueComponents = async () => {
    if (!firestore || !inventory || !request?.id) return;

    const batch = writeBatch(firestore);

    try {
       // 1. Update stock in inventory
      for (const reqComp of request.components) {
        const componentInStock = inventory.find(c => c.id === reqComp.componentId);
        if (componentInStock && componentInStock.availableStock >= reqComp.quantity) {
          const componentRef = doc(firestore, 'inventory', reqComp.componentId);
          batch.update(componentRef, {
            availableStock: increment(-reqComp.quantity),
          });
        } else {
          toast({
            title: 'Error: Insufficient Stock',
            description: `Not enough stock for ${reqComp.name}.`,
            variant: 'destructive',
          });
          return; // Abort
        }
      }
      
      // 2. Update the request status and dates
      const requestRef = doc(firestore, 'requests', request.id);
      batch.update(requestRef, {
        status: 'issued',
        issueDate: Timestamp.now(),
        expectedReturnDate: Timestamp.fromDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)), // 14 days
      });
      
      await batch.commit();

      toast({
        title: 'Success!',
        description: `Components for ${request.refId} have been issued.`,
      });

      router.push('/student-db');

    } catch (error) {
      console.error("Error issuing components: ", error);
      toast({
        title: 'Error',
        description: 'Could not issue components. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  if (!request) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Component List</CardTitle>
        <CardDescription>
          Only issue components if there is sufficient stock.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isInventoryLoading && <p>Loading inventory...</p>}
          {request.components.map((reqComponent, index) => {
            const componentDetails = inventory?.find(
              (c) => c.id === reqComponent.componentId
            );
            const isStockSufficient = componentDetails ? componentDetails.availableStock >= reqComponent.quantity : false;

            return (
              <div key={reqComponent.componentId}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Checkbox
                      id={reqComponent.componentId}
                      checked={checkedItems[reqComponent.componentId]}
                      onCheckedChange={(checked) =>
                        handleCheckboxChange(
                          reqComponent.componentId,
                          checked as boolean
                        )
                      }
                      disabled={!isStockSufficient || request.status !== 'pending'}
                    />
                    <label
                      htmlFor={reqComponent.componentId}
                      className="text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {reqComponent.name} (Qty: {reqComponent.quantity})
                    </label>
                  </div>
                  <span className={`text-sm ${isStockSufficient ? 'text-muted-foreground' : 'text-destructive'}`}>
                    [In Stock: {componentDetails?.availableStock ?? 'N/A'}]
                    {!isStockSufficient && " (Insufficient)"}
                  </span>
                </div>
                {index < request.components.length - 1 && (
                  <Separator className="mt-4" />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleIssueComponents}
          disabled={!allItemsChecked || request.status !== 'pending' || isInventoryLoading}
        >
          {request.status === 'pending' ? 'Issue All Components' : 'Issued'}
        </Button>
      </CardFooter>
    </Card>
  );
}
