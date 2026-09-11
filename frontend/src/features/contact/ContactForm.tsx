import { Formik, Form, Field, ErrorMessage } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import * as yup from 'yup'
import { sendContact } from '../../shared/lib/api'

export function ContactForm() {
  const { t } = useTranslation()
  const [done, setDone] = useState(false)
  const [networkError, setNetworkError] = useState<string | null>(null)
  const schema = yup.object({
    fullName: yup.string().trim().min(2).required(t('form.required')),
    email: yup.string().trim().email(t('form.emailInvalid')).required(t('form.required')),
    subject: yup.string().trim().min(3).required(t('form.required')),
    message: yup.string().trim().min(20, t('form.messageMin')).required(t('form.required')),
    consent: yup.boolean().oneOf([true], t('form.consentRequired')),
  })

  if (done) {
    return <div className="alert alert-success">{t('form.contactOk')}</div>
  }

  return (
    <Formik
      initialValues={{ fullName: '', email: '', subject: '', message: '', consent: false }}
      validationSchema={schema}
      onSubmit={async (values, helpers) => {
        setNetworkError(null)
        try {
          await sendContact({ ...values, consent: true })
          setDone(true)
        } catch {
          setNetworkError(t('form.network'))
        } finally {
          helpers.setSubmitting(false)
        }
      }}
    >
      {({ isSubmitting }) => (
        <Form className="grid gap-4">
          {networkError ? (
            <div className="alert alert-error text-sm" role="alert">
              {networkError}
            </div>
          ) : null}
          <label className="form-control">
            <span className="label-text font-medium">{t('form.fullName')}</span>
            <Field name="fullName" className="input input-bordered" />
            <ErrorMessage name="fullName" component="span" className="label-text-alt text-error" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium">{t('form.email')}</span>
            <Field name="email" type="email" className="input input-bordered" />
            <ErrorMessage name="email" component="span" className="label-text-alt text-error" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium">{t('form.subject')}</span>
            <Field name="subject" className="input input-bordered" />
            <ErrorMessage name="subject" component="span" className="label-text-alt text-error" />
          </label>
          <label className="form-control">
            <span className="label-text font-medium">{t('form.message')}</span>
            <Field as="textarea" name="message" rows={5} className="textarea textarea-bordered" />
            <ErrorMessage name="message" component="span" className="label-text-alt text-error" />
          </label>
          <label className="flex items-start gap-3 text-sm">
            <Field type="checkbox" name="consent" className="checkbox mt-0.5" />
            <span>
              {t('form.consent')}{' '}
              <Link to="/confidentialite" className="link">
                {t('privacy.title')}
              </Link>
            </span>
          </label>
          <ErrorMessage name="consent" component="p" className="text-sm text-error" />
          <button type="submit" className="inline-flex h-11 items-center justify-center bg-teal px-6 text-sm font-semibold text-ink disabled:opacity-60" disabled={isSubmitting}>
            {isSubmitting ? t('form.sending') : t('form.submit')}
          </button>
        </Form>
      )}
    </Formik>
  )
}
