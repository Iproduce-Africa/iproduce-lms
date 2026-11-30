"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  addToCartAction,
  checkoutAction,
  enrollFreeAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
  removeFromCartAction,
  toggleFavoriteAction,
} from "@/app/learner/actions";
import type { CatalogCourse } from "@/lib/learner/catalog-data";
import type {
  CourseListingItem,
  LearnerNotification,
} from "@/lib/learner/library-data";
import type { LearnerLibrarySnapshot } from "@/lib/learner/server/library-server";
import { captureProductEvent } from "@/lib/analytics/posthog-client";

interface LearnerLibraryContextValue {
  hydrated: boolean;
  /** Published catalog, trending-ordered (most enrolled first). */
  catalog: CatalogCourse[];
  categoryCounts: Record<string, number>;
  cartIds: string[];
  favoriteIds: string[];
  cartItems: CourseListingItem[];
  favoriteItems: CourseListingItem[];
  enrolledItems: CourseListingItem[];
  cartCount: number;
  favoritesCount: number;
  unreadNotificationCount: number;
  notifications: Array<LearnerNotification & { read: boolean }>;
  getListing: (courseId: string) => CourseListingItem | undefined;
  isInCart: (courseId: string) => boolean;
  isFavorite: (courseId: string) => boolean;
  isEnrolled: (courseId: string) => boolean;
  isCourseStarted: (courseId: string) => boolean;
  addToCart: (courseId: string) => void;
  removeFromCart: (courseId: string) => void;
  toggleFavorite: (courseId: string) => void;
  enrollCourse: (courseId: string) => void;
  checkout: (courseIds: string[]) => Promise<boolean>;
  markCourseStarted: (courseId: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
}

const LearnerLibraryContext = createContext<LearnerLibraryContextValue | null>(
  null,
);

interface LearnerLibraryProviderProps {
  children: ReactNode;
  /** Server-fetched snapshot; state mutates optimistically from here. */
  initial: LearnerLibrarySnapshot;
}

export function LearnerLibraryProvider({
  children,
  initial,
}: LearnerLibraryProviderProps) {
  const [cartIds, setCartIds] = useState<string[]>(initial.cartIds);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(initial.favoriteIds);
  const [enrolledIds, setEnrolledIds] = useState<string[]>(initial.enrolledIds);
  const [startedIds, setStartedIds] = useState<string[]>(initial.startedIds);
  const [notifications, setNotifications] = useState(initial.notifications);

  const getListing = useCallback(
    (courseId: string) => initial.listings[courseId],
    [initial.listings],
  );

  // Optimistic mutations: update local state immediately, revert if the
  // server action reports failure.
  const addToCart = useCallback((courseId: string) => {
    setCartIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]));
    void addToCartAction(courseId).then((result) => {
      if (!result.ok) {
        setCartIds((prev) => prev.filter((id) => id !== courseId));
      } else {
        captureProductEvent("course_added_to_cart", { course_id: courseId });
      }
    });
  }, []);

  const removeFromCart = useCallback((courseId: string) => {
    setCartIds((prev) => prev.filter((id) => id !== courseId));
    void removeFromCartAction(courseId).then((result) => {
      if (!result.ok) {
        setCartIds((prev) =>
          prev.includes(courseId) ? prev : [...prev, courseId],
        );
      }
    });
  }, []);

  const toggleFavorite = useCallback((courseId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId],
    );
    void toggleFavoriteAction(courseId).then((result) => {
      if (!result.ok) {
        setFavoriteIds((prev) =>
          prev.includes(courseId)
            ? prev.filter((id) => id !== courseId)
            : [...prev, courseId],
        );
      }
    });
  }, []);

  const enrollCourse = useCallback((courseId: string) => {
    setEnrolledIds((prev) =>
      prev.includes(courseId) ? prev : [...prev, courseId],
    );
    void enrollFreeAction(courseId).then((result) => {
      if (!result.ok) {
        setEnrolledIds((prev) => prev.filter((id) => id !== courseId));
      } else {
        captureProductEvent("course_enrolled", {
          course_id: courseId,
          value: 0,
        });
      }
    });
  }, []);

  const checkout = useCallback(async (courseIds: string[]) => {
    const result = await checkoutAction(courseIds);
    if (result.ok) {
      setEnrolledIds((prev) => [
        ...prev,
        ...courseIds.filter((id) => !prev.includes(id)),
      ]);
      setCartIds((prev) => prev.filter((id) => !courseIds.includes(id)));
      captureProductEvent("checkout_started", {
        course_ids: courseIds,
        item_count: courseIds.length,
      });
      captureProductEvent("purchase_completed", {
        course_ids: courseIds,
        item_count: courseIds.length,
      });
    }
    return result.ok;
  }, []);

  const markCourseStarted = useCallback((courseId: string) => {
    setStartedIds((prev) =>
      prev.includes(courseId) ? prev : [...prev, courseId],
    );
  }, []);

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification,
      ),
    );
    void markNotificationReadAction(notificationId);
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true })),
    );
    void markAllNotificationsReadAction();
  }, []);

  const toListings = useCallback(
    (ids: string[]) =>
      ids
        .map((id) => initial.listings[id])
        .filter((item): item is CourseListingItem => Boolean(item)),
    [initial.listings],
  );

  const cartItems = useMemo(() => toListings(cartIds), [cartIds, toListings]);
  const favoriteItems = useMemo(
    () => toListings(favoriteIds),
    [favoriteIds, toListings],
  );
  const enrolledItems = useMemo(
    () => toListings(enrolledIds),
    [enrolledIds, toListings],
  );

  const unreadNotificationCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  const value = useMemo<LearnerLibraryContextValue>(
    () => ({
      // Snapshot state is server-rendered, so consumers never need to
      // wait for a client-side hydration pass anymore.
      hydrated: true,
      catalog: initial.catalog,
      categoryCounts: initial.categoryCounts,
      cartIds,
      favoriteIds,
      cartItems,
      favoriteItems,
      enrolledItems,
      cartCount: cartIds.length,
      favoritesCount: favoriteIds.length,
      unreadNotificationCount,
      notifications,
      getListing,
      isInCart: (courseId) => cartIds.includes(courseId),
      isFavorite: (courseId) => favoriteIds.includes(courseId),
      isEnrolled: (courseId) => enrolledIds.includes(courseId),
      isCourseStarted: (courseId) => startedIds.includes(courseId),
      addToCart,
      removeFromCart,
      toggleFavorite,
      enrollCourse,
      checkout,
      markCourseStarted,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      initial.catalog,
      initial.categoryCounts,
      cartIds,
      favoriteIds,
      cartItems,
      favoriteItems,
      enrolledItems,
      enrolledIds,
      startedIds,
      unreadNotificationCount,
      notifications,
      getListing,
      addToCart,
      removeFromCart,
      toggleFavorite,
      enrollCourse,
      checkout,
      markCourseStarted,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return (
    <LearnerLibraryContext.Provider value={value}>
      {children}
    </LearnerLibraryContext.Provider>
  );
}

export function useLearnerLibrary() {
  const context = useContext(LearnerLibraryContext);
  if (!context) {
    throw new Error("useLearnerLibrary must be used within LearnerLibraryProvider");
  }
  return context;
}
