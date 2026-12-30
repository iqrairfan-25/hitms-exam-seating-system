package com.example.smartseating.algorithms;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/** Stable Merge Sort implementation. It sorts the supplied list in place. */
public final class MergeSort {

    private MergeSort() {
    }

    public static <T> void sort(List<T> values, Comparator<? super T> comparator) {
        if (values == null || comparator == null) {
            throw new IllegalArgumentException("List and comparator must not be null.");
        }
        if (values.size() < 2) {
            return;
        }

        List<T> auxiliary = new ArrayList<>(Collections.nCopies(values.size(), null));
        mergeSort(values, auxiliary, 0, values.size() - 1, comparator);
    }

    private static <T> void mergeSort(
            List<T> values,
            List<T> auxiliary,
            int left,
            int right,
            Comparator<? super T> comparator) {

        if (left >= right) {
            return;
        }

        int middle = left + (right - left) / 2;
        mergeSort(values, auxiliary, left, middle, comparator);
        mergeSort(values, auxiliary, middle + 1, right, comparator);
        merge(values, auxiliary, left, middle, right, comparator);
    }

    private static <T> void merge(
            List<T> values,
            List<T> auxiliary,
            int left,
            int middle,
            int right,
            Comparator<? super T> comparator) {

        for (int index = left; index <= right; index++) {
            auxiliary.set(index, values.get(index));
        }

        int i = left;
        int j = middle + 1;
        int k = left;

        while (i <= middle && j <= right) {
            // <= keeps the algorithm stable when two surnames are equal.
            if (comparator.compare(auxiliary.get(i), auxiliary.get(j)) <= 0) {
                values.set(k++, auxiliary.get(i++));
            } else {
                values.set(k++, auxiliary.get(j++));
            }
        }

        while (i <= middle) {
            values.set(k++, auxiliary.get(i++));
        }

        while (j <= right) {
            values.set(k++, auxiliary.get(j++));
        }
    }
}
