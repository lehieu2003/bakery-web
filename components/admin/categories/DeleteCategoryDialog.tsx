'use client';

import { Loader2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useDeleteCategory } from '@/hooks/admin/use-categories';
import type { Dispatch, SetStateAction } from 'react';

export default function DeleteCategoryDialog({
  deleteId,
  setDeleteId,
  deleteMutation,
  handleDelete,
}: {
  deleteId: string | null;
  setDeleteId: Dispatch<SetStateAction<string | null>>;
  deleteMutation: ReturnType<typeof useDeleteCategory>;
  handleDelete: (id: string) => Promise<void>;
}) {
  return (
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='font-serif text-base'>
              Xóa danh mục?
            </AlertDialogTitle>
            <AlertDialogDescription className='text-xs'>
              Danh mục sẽ bị xoá vĩnh viễn. Đảm bảo không còn sản phẩm hoặc danh
              mục con bên trong.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className='text-xs h-8'>Huỷ</AlertDialogCancel>
            <AlertDialogAction
              className='text-xs h-8 bg-destructive hover:bg-destructive/90 text-destructive-foreground'
              onClick={() => deleteId && handleDelete(deleteId)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className='w-3 h-3 animate-spin mr-1' />
              )}
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
  );
}
