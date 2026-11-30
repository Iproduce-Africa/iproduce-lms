"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EyeIcon } from "@/components/icons";
import {
  CopyIcon,
  EyeOffIcon,
  PencilIcon,
  PlusIcon,
} from "@/components/icons/admin";
import {
  CertificatesIcon,
  CircleCheckIcon,
  CoursesIcon,
  TrashIcon,
  TrophyIcon,
  XIcon,
} from "@/components/icons/learner";
import { AdminCard } from "@/components/admin/AdminCard";
import { CertificatePreview } from "@/components/admin/certificates/CertificatePreview";
import {
  CourseBuilderField,
  courseBuilderInputClassName,
  courseBuilderTextareaClassName,
} from "@/components/admin/course-builder/CourseBuilderField";
import { ActionMenu } from "@/components/ui/ActionMenu";
import { Button } from "@/components/ui/Button";
import { DropdownSelect } from "@/components/ui/DropdownSelect";
import { FieldTabs } from "@/components/ui/FieldTabs";
import {
  certificateDesigns,
  defaultCertificateDesign,
  getCertificateDesign,
  MAX_TITLE_SCALE,
  MIN_TITLE_SCALE,
  type CertificateColors,
  type CertificateDesignSlug,
} from "@/lib/admin/certificate-designs";
import {
  formatCertificateDate,
  type AdminCertificateTemplate,
  type AdminCertificatesData,
  type CertificateCourse,
} from "@/lib/admin/certificates-data";
import { adminCourseStatusStyles } from "@/lib/admin/courses-data";
import { createClient } from "@/lib/supabase/client";
import type { CourseStatus, Json } from "@/lib/supabase/database.types";
import { uploadImageToCloudinary } from "@/lib/uploads/cloudinary";
import { cn } from "@/lib/cn";

interface CertificateFormValues {
  courseId: string;
  title: string;
  description: string;
  signatoryName: string;
  signatoryTitle: string;
  design: CertificateDesignSlug;
  colors: CertificateColors;
  titleScale: number;
  institutionName: string;
  logoUrl: string | null;
  signatureUrl: string | null;
}

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; template: AdminCertificateTemplate }
  | { mode: "duplicate"; template: AdminCertificateTemplate };

export function AdminCertificatesPageContent({
  data,
}: {
  data: AdminCertificatesData;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [templates, setTemplates] = useState(data.templates);
  const [modalState, setModalState] = useState<ModalState | null>(null);

  // Adopt fresh server data after router.refresh() (adjusted during render).
  const [prevTemplatesProp, setPrevTemplatesProp] = useState(data.templates);
  if (data.templates !== prevTemplatesProp) {
    setPrevTemplatesProp(data.templates);
    setTemplates(data.templates);
  }
  const [previewTemplate, setPreviewTemplate] =
    useState<AdminCertificateTemplate | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const eligibleCourses = useMemo(
    () =>
      data.certificateCourses.filter(
        (course) =>
          !templates.some((template) => template.courseId === course.id),
      ),
    [data.certificateCourses, templates],
  );

  const totalIssued = templates.reduce(
    (sum, template) => sum + template.issuedCount,
    0,
  );

  function openCreate() {
    setFormError(null);
    setModalState({ mode: "create" });
  }

  function openEdit(template: AdminCertificateTemplate) {
    setFormError(null);
    setModalState({ mode: "edit", template });
  }

  function openDuplicate(template: AdminCertificateTemplate) {
    setFormError(null);
    setModalState({ mode: "duplicate", template });
  }

  async function setCourseStatus(
    template: AdminCertificateTemplate,
    courseStatus: CourseStatus,
  ) {
    const { error } = await supabase
      .from("courses")
      .update({ status: courseStatus })
      .eq("id", template.courseId);

    if (error) {
      console.error("Failed to update course status:", error.message);
      return;
    }

    setTemplates((prev) =>
      prev.map((candidate) =>
        candidate.courseId === template.courseId
          ? { ...candidate, courseStatus }
          : candidate,
      ),
    );
    router.refresh();
  }

  async function handleSubmit(values: CertificateFormValues) {
    if (isSaving || !modalState) return;
    setIsSaving(true);
    setFormError(null);

    const sharedFields = {
      title: values.title.trim(),
      description: values.description,
      signatory_name: values.signatoryName.trim(),
      signatory_title: values.signatoryTitle.trim(),
      design: values.design,
      colors: {
        ...values.colors,
        titleScale: values.titleScale,
      } as unknown as Json,
      institution_name: values.institutionName.trim(),
      logo_url: values.logoUrl,
      signature_url: values.signatureUrl,
    };

    if (modalState.mode === "edit") {
      const { error } = await supabase
        .from("certificate_templates")
        .update(sharedFields)
        .eq("id", modalState.template.id);

      if (error) {
        setFormError(error.message);
        setIsSaving(false);
        return;
      }

      setTemplates((prev) =>
        prev.map((template) =>
          template.id === modalState.template.id
            ? {
                ...template,
                title: sharedFields.title,
                description: values.description,
                signatoryName: sharedFields.signatory_name,
                signatoryTitle: sharedFields.signatory_title,
                design: values.design,
                colors: values.colors,
                titleScale: values.titleScale,
                institutionName: sharedFields.institution_name,
                logoUrl: values.logoUrl,
                signatureUrl: values.signatureUrl,
              }
            : template,
        ),
      );
    } else {
      const course = eligibleCourses.find(
        (candidate) => candidate.id === values.courseId,
      );
      if (!course) {
        setFormError("Select a certificate-enabled course.");
        setIsSaving(false);
        return;
      }

      const { data: inserted, error } = await supabase
        .from("certificate_templates")
        .insert({ ...sharedFields, course_id: values.courseId })
        .select("id, created_at")
        .single();

      if (error || !inserted) {
        if (error?.code === "23505") {
          // Unique course constraint: a certificate already exists (likely
          // created from another tab or a stale page). Pull in fresh data.
          setFormError(
            "This course already has a certificate — the list has been refreshed.",
          );
          router.refresh();
        } else {
          setFormError(error?.message ?? "Could not create the certificate.");
        }
        setIsSaving(false);
        return;
      }

      setTemplates((prev) => [
        {
          id: inserted.id,
          courseId: course.id,
          courseTitle: course.title,
          courseStatus: course.status,
          title: sharedFields.title,
          description: values.description,
          signatoryName: sharedFields.signatory_name,
          signatoryTitle: sharedFields.signatory_title,
          design: values.design,
          colors: values.colors,
          titleScale: values.titleScale,
          institutionName: sharedFields.institution_name,
          logoUrl: values.logoUrl,
          signatureUrl: values.signatureUrl,
          issuedCount: 0,
          createdAt: formatCertificateDate(new Date(inserted.created_at)),
        },
        ...prev,
      ]);
    }

    setIsSaving(false);
    setModalState(null);
    router.refresh();
  }

  async function handleDelete(templateId: string) {
    const { error } = await supabase
      .from("certificate_templates")
      .delete()
      .eq("id", templateId);

    if (error) {
      console.error("Failed to delete certificate:", error.message);
      return;
    }

    setTemplates((prev) =>
      prev.filter((template) => template.id !== templateId),
    );
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:gap-8 lg:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-primary md:text-[1.75rem] md:leading-9">
            Certificates
          </h1>
          <p className="max-w-2xl text-sm text-on-surface-variant md:text-base">
            Design the certificates learners earn when they complete
            certificate-enabled courses.
          </p>
        </div>
        <Button className="w-full shrink-0 lg:w-auto" onClick={openCreate}>
          <PlusIcon className="size-5" />
          Create Certificate
        </Button>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CertificateStatCard
          icon={<CertificatesIcon className="size-5" />}
          label="Certificate Templates"
          value={templates.length.toLocaleString()}
        />
        <CertificateStatCard
          icon={<CoursesIcon className="size-5" />}
          label="Certificate-Enabled Courses"
          value={data.certificateCourses.length.toLocaleString()}
        />
        <CertificateStatCard
          icon={<TrophyIcon className="size-5" />}
          label="Certificates Issued"
          value={totalIssued.toLocaleString()}
        />
      </section>

      {templates.length === 0 ? (
        <AdminCard className="flex flex-col items-center gap-3 px-6 py-12 text-center">
          <CertificatesIcon className="size-10 text-outline-variant" />
          <p className="text-lg font-semibold text-on-surface">
            No certificates yet
          </p>
          <p className="max-w-md text-sm text-on-surface-variant">
            Create a certificate for a certificate-enabled course. Enable
            certification for a course in the course builder&apos;s publish
            step.
          </p>
        </AdminCard>
      ) : (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-on-surface">
              Course Certificates
            </h2>
            <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">
              {templates.length} Total
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => {
              const status = adminCourseStatusStyles[template.courseStatus];

              return (
                <div key={template.id} className="group h-full">
                  <AdminCard interactive className="flex h-full flex-col">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setPreviewTemplate(template)}
                        className="block w-full overflow-hidden border-b border-card-border bg-surface-container-low"
                        aria-label={`Preview ${template.title}`}
                      >
                        <CertificatePreview
                          design={template.design}
                          colors={template.colors}
                          title={template.title}
                          description={template.description}
                          signatoryName={template.signatoryName}
                          signatoryTitle={template.signatoryTitle}
                          titleScale={template.titleScale}
                          institutionName={template.institutionName}
                          logoUrl={template.logoUrl}
                          signatureUrl={template.signatureUrl}
                          courseTitle={template.courseTitle}
                          className="pointer-events-none transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </button>
                      <span
                        className={cn(
                          "absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold",
                          status.className,
                        )}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-base font-semibold text-on-surface group-hover:text-primary">
                            {template.title}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-on-surface-variant">
                            {template.signatoryName
                              ? `Signed by ${template.signatoryName}${
                                  template.signatoryTitle
                                    ? `, ${template.signatoryTitle}`
                                    : ""
                                }`
                              : "No signatory set"}
                          </p>
                        </div>
                        <ActionMenu
                          ariaLabel={`Actions for ${template.title}`}
                          items={[
                            {
                              id: "preview",
                              label: "Preview",
                              icon: <EyeIcon className="size-4" />,
                              onClick: () => setPreviewTemplate(template),
                            },
                            {
                              id: "edit",
                              label: "Edit",
                              icon: <PencilIcon className="size-4" />,
                              onClick: () => openEdit(template),
                            },
                            {
                              id: "duplicate",
                              label: "Duplicate",
                              icon: <CopyIcon className="size-4" />,
                              onClick: () => openDuplicate(template),
                            },
                            template.courseStatus === "published"
                              ? {
                                  id: "unpublish-course",
                                  label: "Unpublish Course",
                                  icon: <EyeOffIcon className="size-4" />,
                                  onClick: () =>
                                    void setCourseStatus(template, "draft"),
                                }
                              : {
                                  id: "publish-course",
                                  label: "Publish Course",
                                  icon: <CircleCheckIcon className="size-4" />,
                                  onClick: () =>
                                    void setCourseStatus(template, "published"),
                                },
                            {
                              id: "delete",
                              label: "Delete",
                              icon: <TrashIcon className="size-4" />,
                              onClick: () => void handleDelete(template.id),
                              destructive: true,
                            },
                          ]}
                        />
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-2 text-sm text-on-surface-variant">
                        <span className="inline-flex items-center gap-1.5">
                          <TrophyIcon className="size-4 text-outline" />
                          {template.issuedCount.toLocaleString()} issued
                        </span>
                        <span className="shrink-0 text-xs text-outline">
                          {template.createdAt}
                        </span>
                      </div>
                    </div>
                  </AdminCard>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {modalState && (
        <CertificateEditorModal
          modalState={modalState}
          eligibleCourses={eligibleCourses}
          isSaving={isSaving}
          error={formError}
          onClose={() => setModalState(null)}
          onSubmit={handleSubmit}
        />
      )}

      {previewTemplate && (
        <CertificatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onEdit={() => {
            setPreviewTemplate(null);
            openEdit(previewTemplate);
          }}
        />
      )}
    </div>
  );
}

function CertificateStatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <AdminCard className="flex flex-col gap-4 p-4 sm:p-5">
      <span className="flex size-10 items-center justify-center rounded-xl bg-secondary-container/40 text-secondary">
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold tracking-wider text-outline uppercase">
          {label}
        </p>
        <p className="text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
          {value}
        </p>
      </div>
    </AdminCard>
  );
}

function useModalChrome(onClose: () => void) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);
}

/** Compact image-upload row: shows the custom image or the default note. */
function BrandingAssetField({
  label,
  value,
  defaultLabel,
  onChange,
}: {
  label: string;
  value: string | null;
  defaultLabel: string;
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || isUploading) return;

    setError(null);
    setIsUploading(true);

    void (async () => {
      const result = await uploadImageToCloudinary(file, "certificates");
      if (result.ok) {
        onChange(result.url);
      } else {
        setError(result.error);
      }
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    })();
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-on-surface-variant">
        {label}
      </span>
      <div className="flex items-center gap-3 rounded-xl border border-card-border bg-surface-container-low/40 p-3">
        <span className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-card-border bg-white">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <span className="px-1 text-center text-[10px] leading-tight text-outline">
              Default
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-on-surface-variant">
            {value ? "Custom image uploaded" : `Using the default ${defaultLabel}`}
          </p>
          {error && (
            <p className="text-xs text-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <Button
            type="button"
            variant="outline"
            className="min-h-9 px-3 text-xs"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? "Uploading…" : value ? "Replace" : "Upload"}
          </Button>
          {value && (
            <Button
              type="button"
              variant="outline"
              className="min-h-9 px-3 text-xs text-error hover:bg-error/5 hover:text-error"
              onClick={() => onChange(null)}
              disabled={isUploading}
            >
              Remove
            </Button>
          )}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="sr-only"
        onChange={handleFileChange}
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <span className="text-sm font-medium text-on-surface-variant">
        {label}
      </span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-card-border bg-input-fill p-1"
          aria-label={`${label} color`}
        />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${courseBuilderInputClassName} h-10 min-w-0`}
          aria-label={`${label} hex value`}
        />
      </div>
    </div>
  );
}

function CertificateEditorModal({
  modalState,
  eligibleCourses,
  isSaving,
  error,
  onClose,
  onSubmit,
}: {
  modalState: ModalState;
  eligibleCourses: CertificateCourse[];
  isSaving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: CertificateFormValues) => void;
}) {
  const isEdit = modalState.mode === "edit";
  const isDuplicate = modalState.mode === "duplicate";
  const template = modalState.mode === "create" ? null : modalState.template;

  // A duplicate copies the design and details but targets a new course.
  const [courseId, setCourseId] = useState(isEdit ? template!.courseId : "");
  const [title, setTitle] = useState(template?.title ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [signatoryName, setSignatoryName] = useState(
    template?.signatoryName ?? "",
  );
  const [signatoryTitle, setSignatoryTitle] = useState(
    template?.signatoryTitle ?? "",
  );
  const [design, setDesign] = useState<CertificateDesignSlug>(
    template?.design ?? defaultCertificateDesign.slug,
  );
  const [colors, setColors] = useState<CertificateColors>(
    template?.colors ?? { ...defaultCertificateDesign.defaultColors },
  );
  const [titleScale, setTitleScale] = useState(template?.titleScale ?? 1);
  const [institutionName, setInstitutionName] = useState(
    template?.institutionName ?? "",
  );
  const [logoUrl, setLogoUrl] = useState<string | null>(
    template?.logoUrl ?? null,
  );
  const [signatureUrl, setSignatureUrl] = useState<string | null>(
    template?.signatureUrl ?? null,
  );
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");

  useModalChrome(onClose);

  const courseOptions = [
    { value: "", label: "Select a course" },
    ...eligibleCourses.map((course) => ({
      value: course.id,
      label: course.title,
    })),
  ];

  const courseTitle = isEdit
    ? template?.courseTitle
    : eligibleCourses.find((candidate) => candidate.id === courseId)?.title;

  const canSubmit =
    title.trim().length > 0 && (isEdit || courseId.length > 0) && !isSaving;

  function handleCourseChange(nextCourseId: string) {
    setCourseId(nextCourseId);
    // Suggest a title from the course name until the admin types their own.
    const course = eligibleCourses.find(
      (candidate) => candidate.id === nextCourseId,
    );
    if (course && title.trim().length === 0) {
      setTitle(`${course.title} Certificate`);
    }
  }

  function handleDesignChange(slug: CertificateDesignSlug) {
    // Adopt the new template's palette unless the colors were customized.
    const currentDefaults = getCertificateDesign(design).defaultColors;
    const usingDefaults =
      colors.primary === currentDefaults.primary &&
      colors.accent === currentDefaults.accent;

    setDesign(slug);
    if (usingDefaults) {
      setColors({ ...getCertificateDesign(slug).defaultColors });
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border p-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2
              id="certificate-modal-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              {isEdit
                ? "Edit Certificate"
                : isDuplicate
                  ? "Duplicate Certificate"
                  : "Create Certificate"}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {isEdit
                ? "Update the design and details learners receive for this course."
                : isDuplicate
                  ? "The design and details carry over — pick the course this copy is for."
                  : "Pick a template, adjust the colors, and fill in the details."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low hover:text-on-surface-variant"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <form
          className="grid min-h-0 flex-1 gap-6 overflow-y-auto p-5 sm:p-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]"
          onSubmit={(event) => {
            event.preventDefault();
            if (!canSubmit) return;
            onSubmit({
              courseId,
              title,
              description,
              signatoryName,
              signatoryTitle,
              design,
              colors,
              titleScale,
              institutionName,
              logoUrl,
              signatureUrl,
            });
          }}
        >
          <FieldTabs
            value={mobileTab}
            onChange={setMobileTab}
            options={[
              { value: "editor", label: "Editor" },
              { value: "preview", label: "Preview" },
            ]}
            ariaLabel="Certificate editor view"
            className="lg:hidden"
          />

          <div
            className={cn(
              "min-w-0 flex-col gap-4",
              mobileTab === "editor" ? "flex" : "hidden",
              "lg:flex",
            )}
          >
            <CourseBuilderField label="Course">
              {isEdit ? (
                <p className="flex min-h-12 items-center rounded-xl bg-input-fill px-4 text-sm font-medium text-on-surface">
                  {template?.courseTitle}
                </p>
              ) : eligibleCourses.length === 0 ? (
                <p className="rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
                  Every certificate-enabled course already has a certificate.
                  Enable certification for a course in the course
                  builder&apos;s publish step first.
                </p>
              ) : (
                <DropdownSelect
                  value={courseId}
                  onChange={handleCourseChange}
                  options={courseOptions}
                  ariaLabel="Certificate course"
                />
              )}
            </CourseBuilderField>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-on-surface-variant">
                Template
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {certificateDesigns.map((option) => (
                  <button
                    key={option.slug}
                    type="button"
                    onClick={() => handleDesignChange(option.slug)}
                    className={cn(
                      "flex flex-col gap-1.5 rounded-xl border p-1.5 text-left transition-colors",
                      design === option.slug
                        ? "border-secondary ring-2 ring-secondary/25"
                        : "border-card-border hover:border-secondary/50",
                    )}
                  >
                    <CertificatePreview
                      design={option.slug}
                      colors={
                        design === option.slug
                          ? colors
                          : option.defaultColors
                      }
                      title={title}
                      description={description}
                      signatoryName={signatoryName}
                      signatoryTitle={signatoryTitle}
                      titleScale={titleScale}
                      institutionName={institutionName}
                      logoUrl={logoUrl}
                      signatureUrl={signatureUrl}
                      courseTitle={courseTitle}
                      className="pointer-events-none w-full overflow-hidden rounded-md border border-card-border"
                    />
                    <span className="px-1 text-xs font-medium text-on-surface">
                      {option.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-on-surface-variant">
                  Colors
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setColors({
                      ...getCertificateDesign(design).defaultColors,
                    })
                  }
                  className="text-xs font-medium text-primary hover:text-primary-container"
                >
                  Reset to template colors
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                <ColorField
                  label="Primary"
                  value={colors.primary}
                  onChange={(primary) =>
                    setColors((prev) => ({ ...prev, primary }))
                  }
                />
                <ColorField
                  label="Accent"
                  value={colors.accent}
                  onChange={(accent) =>
                    setColors((prev) => ({ ...prev, accent }))
                  }
                />
              </div>
            </div>

            <CourseBuilderField label="Certificate title">
              <input
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Certificate of Achievement"
                className={`${courseBuilderInputClassName} h-12`}
                required
              />
            </CourseBuilderField>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-on-surface-variant">
                  Title size
                </span>
                <span className="text-xs font-semibold text-on-surface">
                  {Math.round(titleScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={Math.round(MIN_TITLE_SCALE * 100)}
                max={Math.round(MAX_TITLE_SCALE * 100)}
                step={5}
                value={Math.round(titleScale * 100)}
                onChange={(event) =>
                  setTitleScale(Number(event.target.value) / 100)
                }
                className="w-full accent-primary"
                aria-label="Certificate title size"
              />
            </div>

            <CourseBuilderField label="Description (shown on the certificate)">
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Awarded for successfully completing all modules and assessments."
                className={`${courseBuilderTextareaClassName} min-h-[6.5rem]`}
              />
            </CourseBuilderField>

            <div className="grid gap-4 sm:grid-cols-2">
              <CourseBuilderField label="Signatory name">
                <input
                  type="text"
                  value={signatoryName}
                  onChange={(event) => setSignatoryName(event.target.value)}
                  placeholder="e.g. Dr. Jane Doe"
                  className={`${courseBuilderInputClassName} h-12`}
                />
              </CourseBuilderField>
              <CourseBuilderField label="Signatory title">
                <input
                  type="text"
                  value={signatoryTitle}
                  onChange={(event) => setSignatoryTitle(event.target.value)}
                  placeholder="e.g. Director of Learning"
                  className={`${courseBuilderInputClassName} h-12`}
                />
              </CourseBuilderField>
            </div>

            <CourseBuilderField label="Institution / Organization (optional)">
              <input
                type="text"
                value={institutionName}
                onChange={(event) => setInstitutionName(event.target.value)}
                placeholder="e.g. Green Valley Institute"
                className={`${courseBuilderInputClassName} h-12`}
              />
            </CourseBuilderField>

            <BrandingAssetField
              label="Institution logo (optional)"
              value={logoUrl}
              defaultLabel="iProduce logo"
              onChange={setLogoUrl}
            />

            <BrandingAssetField
              label="Signature image (optional)"
              value={signatureUrl}
              defaultLabel="iProduce signature"
              onChange={setSignatureUrl}
            />

            {error && (
              <p className="text-sm text-error" role="alert">
                {error}
              </p>
            )}

            <div className="mt-1 flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="min-h-11 sm:flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!canSubmit}
                className="min-h-11 sm:flex-1"
              >
                {isSaving
                  ? "Saving…"
                  : isEdit
                    ? "Save Changes"
                    : "Create Certificate"}
              </Button>
            </div>
          </div>

          <div
            className={cn(
              "min-w-0 flex-col gap-3 lg:sticky lg:top-0 lg:self-start",
              mobileTab === "preview" ? "flex" : "hidden",
              "lg:flex",
            )}
          >
            <span className="text-sm font-medium text-on-surface-variant">
              Live preview
            </span>
            <CertificatePreview
              design={design}
              colors={colors}
              title={title}
              description={description}
              signatoryName={signatoryName}
              signatoryTitle={signatoryTitle}
              titleScale={titleScale}
              institutionName={institutionName}
              logoUrl={logoUrl}
              signatureUrl={signatureUrl}
              courseTitle={courseTitle}
              className="overflow-hidden rounded-xl border border-card-border shadow-card"
            />
            <p className="text-xs text-on-surface-variant">
              The learner&apos;s name, date, and credential ID are placeholders
              — each is filled in automatically when a certificate is issued.
            </p>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

function CertificatePreviewModal({
  template,
  onClose,
  onEdit,
}: {
  template: AdminCertificateTemplate;
  onClose: () => void;
  onEdit: () => void;
}) {
  useModalChrome(onClose);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        }}
        className="absolute inset-0 cursor-default bg-inverse-surface/40 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-preview-title"
        onClick={(event) => event.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 border-b border-card-border p-5 sm:px-6">
          <div className="flex flex-col gap-1">
            <h2
              id="certificate-preview-title"
              className="text-lg font-bold text-on-surface sm:text-xl"
            >
              {template.title}
            </h2>
            <p className="text-sm text-on-surface-variant">
              {template.courseTitle} •{" "}
              {getCertificateDesign(template.design).label} template
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-outline hover:bg-surface-container-low hover:text-on-surface-variant"
            aria-label="Close"
          >
            <XIcon className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          <CertificatePreview
            design={template.design}
            colors={template.colors}
            title={template.title}
            description={template.description}
            signatoryName={template.signatoryName}
            signatoryTitle={template.signatoryTitle}
            titleScale={template.titleScale}
            institutionName={template.institutionName}
            logoUrl={template.logoUrl}
            signatureUrl={template.signatureUrl}
            courseTitle={template.courseTitle}
            className="overflow-hidden rounded-xl border border-card-border shadow-card"
          />
          <p className="mt-3 text-xs text-on-surface-variant">
            The learner&apos;s name, date, and credential ID are placeholders —
            each is filled in automatically when a certificate is issued.
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-card-border p-4 sm:px-6">
          <Button variant="outline" onClick={onClose} className="min-h-11">
            Close
          </Button>
          <Button onClick={onEdit} className="min-h-11 gap-2">
            <PencilIcon className="size-4" />
            Edit Design
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
