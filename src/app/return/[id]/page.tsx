'use client';

import { useState, useMemo, useEffect } from 'react';
import { notFound } from 'next/navigation';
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
import { DamageLogModal } from '@/components/damage-log-modal';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useCollection, useFirestore } from '@/firebase';
import { doc, writeBatch, Timestamp, collection, increment, query, where, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/provider';
import type { StudentRequest } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';


export default function ReturnPage({ params }: { params: { id: string } }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();
  const { id } = params; // This is the refId

  const requestQuery = useMemoFirebase(
    () =>
      firestore && id
        ? query(collection(firestore, 'requests'), where('refId', '==', id), limit(1))
        : null,
    [firestore, id]
  );
  const { data: requests, isLoading } = useCollection<StudentRequest>(requestQuery);
  const request = requests?.[0];

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState({
    name: '',
    id: '',
  });

  useEffect(() => {
    if (request) {
      const initialCheckedState = request.components.reduce((acc, comp) => {
        acc[comp.componentId] = false;
        return acc;
      }, {} as Record<string, boolean>);
      setCheckedItems(initialCheckedState);
    }
  }, [request]);

  if (isLoading) {
     return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/4" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!request) {
    notFound();
  }

  const handleCheckboxChange = (componentId: string, isChecked: boolean) => {
    setCheckedItems((prev) => ({ ...prev, [componentId]: isChecked }));
  };

  const handleLogDamageClick = (componentName: string, componentId: string) => {
    setSelectedComponent({ name: componentName, id: componentId });
    setModalOpen(true);
  };

  const allItemsChecked = useMemo(() => {
    if (!request) return false;
    return request.components.every((c) => checkedItems[c.componentId]);
  }, [request, checkedItems]);

  const handleReturnComponents = async () => {
    if (!firestore || !request) return;
    
    const batch = writeBatch(firestore);

    // This is a simplified stock update. For production, you might want to read the stock first
    // in a transaction to avoid race conditions.
    for (const reqComp of request.components) {
        const componentRef = doc(firestore, 'inventory', reqComp.componentId);
        batch.update(componentRef, {
          availableStock: increment(reqComp.quantity),
        });
    }
    
    const requestRef = doc(firestore, 'requests', request.id);
    batch.update(requestRef, {
      status: 'returned',
    });

    try {
      await batch.commit();
      toast({
        title: 'Success!',
        description: `Components for ${request.refId} have been returned.`,
      });
      router.push('/student-db');
    } catch(e) {
       toast({
        title: 'Error!',
        description: `Could not return components.`,
        variant: 'destructive'
      });
    }
  };
  
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'issued': return 'default';
      case 'returned': return 'secondary';
      case 'overdue': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <>
      <DamageLogModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        componentName={selectedComponent.name}
        requestId={request.id}
        refId={request.refId}
      />
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Return Components for: {request.refId}</CardTitle>
            <CardDescription>
              Verify each returned item and log any damages.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="font-semibold">Student Details</h3>
              <p>
                <strong>Name:</strong> {request.studentName}
              </p>
              <p>
                <strong>Roll No:</strong> {request.rollNo}
              </p>
              <p>
                <strong>Issue Date:</strong>{' '}
                {request.issueDate ? format(request.issueDate.toDate(), 'dd/MM/yyyy p') : 'N/A'}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-semibold">Request Status</h3>
              <Badge variant={getStatusVariant(request.status)} className="capitalize text-base">
                {request.status}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Issued Component List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {request.components.map((reqComponent, index) => (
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
                        disabled={request.status === 'returned'}
                      />
                      <label
                        htmlFor={reqComponent.componentId}
                        className="text-base font-medium"
                      >
                        {reqComponent.name} (Qty: {reqComponent.quantity})
                      </label>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        handleLogDamageClick(
                          reqComponent.name,
                          reqComponent.componentId
                        )
                      }
                      disabled={request.status === 'returned'}
                    >
                      Log Damage
                    </Button>
                  </div>
                  {index < request.components.length - 1 && (
                    <Separator className="mt-4" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleReturnComponents}
              disabled={!allItemsChecked || request.status === 'returned'}
            >
              {request.status === 'returned'
                ? 'All Components Returned'
                : 'Confirm Full Return'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}
