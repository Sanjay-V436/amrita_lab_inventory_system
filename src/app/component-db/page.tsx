'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { AddComponentModal } from '@/components/add-component-modal';
import { useCollection, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Component } from '@/lib/data';
import { useMemoFirebase } from '@/firebase/provider';
import { Skeleton } from '@/components/ui/skeleton';

export default function ComponentDBPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const firestore = useFirestore();

  const componentsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'inventory') : null),
    [firestore]
  );
  const { data: components, isLoading } = useCollection<Component>(componentsCollection);

  const handleAddComponent = (newComponent: Omit<Component, 'id'>) => {
    if (!componentsCollection) return;
    addDocumentNonBlocking(componentsCollection, newComponent);
  };

  return (
    <>
      <AddComponentModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onAddComponent={handleAddComponent}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Component Inventory</CardTitle>
            <CardDescription>
              Complete inventory of all components in the lab.
            </CardDescription>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>Add Component</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">S.No</TableHead>
                <TableHead>Component Name</TableHead>
                <TableHead className="text-right">Total Quantity</TableHead>
                <TableHead className="text-right">Available Quantity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 <TableRow>
                  <TableCell colSpan={4}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ) : components && components.length > 0 ? (
                components.map((component, index) => (
                  <TableRow key={component.id}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell>{component.name}</TableCell>
                    <TableCell className="text-right">
                      {component.totalQuantity}
                    </TableCell>
                    <TableCell className="text-right">
                      {component.availableStock}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No components in inventory.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
