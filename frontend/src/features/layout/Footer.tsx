import { Formik, Form, Field, ErrorMessage } from 'formik'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import * as yup from 'yup'
import { subscribeNewsletter } from '../../shared/lib/api'
import { SITE, SOCIAL } from '../../shared/config/site'
import { BrandLogo } from '../../shared/ui/BrandLogo'

export function Footer() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<'idle' | 'ok' | 'exists' | 'err'>('idle')

  const schema = yup.object({
    email: yup.string().trim().email(t('form.emailInvalid')).required(t('form.required')),
    consent: yup.boolean().oneOf([true], t('form.consentRequired')),
  })

  return (
    <footer className="mt-auto bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <BrandLogo alt="" className="h-10 w-10 rounded-lg" />
            <p className="font-display text-lg font-bold">9G MÉDIA</p>
          </div>
          <p className="mt-3 text-sm text-white/70">{t('footer.disclaimer')}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {SOCIAL.map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-teal underline-offset-4 hover:underline"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wide">{t('footer.nav')}</p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>
              <Link to="/articles">{t('nav.articles')}</Link>
            </li>
            <li>
              <Link to="/portrait">{t('nav.portrait')}</Link>
            </li>
            <li>
              <Link to="/mission">{t('nav.mission')}</Link>
            </li>
            <li>
              <Link to="/participer">{t('nav.participer')}</Link>
            </li>
            <li>
              <Link to="/services">{t('nav.services')}</Link>
            </li>
            <li>
              <Link to="/contact">{t('nav.contact')}</Link>
            </li>
            <li>
              <Link to="/mentions-legales">{t('legal.title')}</Link>
            </li>
            <li>
              <Link to="/confidentialite">{t('privacy.title')}</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wide">{t('footer.contact')}</p>
          <ul className="mt-3 space-y-2 text-sm text-white/80">
            <li>
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <span>WhatsApp : {SITE.phoneDisplay}</span>
              </a>
            </li>
            <li>
              <a href={`tel:${SITE.phone}`} className="hover:text-teal">
                Tél. : {SITE.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="hover:text-teal">
                E-mail : {SITE.email}
              </a>
            </li>
            <li>{t('brand.address')}</li>
          </ul>
        </div>
        <div>
          <p className="font-display text-sm font-bold uppercase tracking-wide">{t('footer.newsletter')}</p>
          <p className="mt-3 text-sm text-white/70">{t('footer.newsletterLead')}</p>
          <Formik
            initialValues={{ email: '', consent: false }}
            validationSchema={schema}
            onSubmit={async (values, helpers) => {
              setStatus('idle')
              try {
                const res = await subscribeNewsletter(values.email, values.consent)
                setStatus(res.created ? 'ok' : 'exists')
                helpers.resetForm()
              } catch {
                setStatus('err')
              } finally {
                helpers.setSubmitting(false)
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="mt-4 space-y-3">
                <label className="sr-only" htmlFor="nl-email">
                  {t('form.email')}
                </label>
                <Field
                  id="nl-email"
                  name="email"
                  type="email"
                  className="input input-bordered w-full text-ink"
                  placeholder={t('form.email')}
                />
                <ErrorMessage name="email" component="p" className="text-xs text-red-200" />
                <label className="flex items-start gap-2 text-xs text-white/80">
                  <Field type="checkbox" name="consent" className="checkbox checkbox-sm mt-0.5 border-white" />
                  <span>
                    {t('form.newsletterConsent')}{' '}
                    <Link to="/confidentialite" className="underline">
                      {t('privacy.title')}
                    </Link>
                  </span>
                </label>
                <ErrorMessage name="consent" component="p" className="text-xs text-red-200" />
                <button type="submit" className="inline-flex h-11 w-full items-center justify-center rounded-sm bg-teal text-sm font-semibold text-ink disabled:opacity-60" disabled={isSubmitting}>
                  {isSubmitting ? t('form.sending') : t('form.newsletterSubmit')}
                </button>
                {status === 'ok' ? <p className="text-xs text-teal">{t('form.newsletterOk')}</p> : null}
                {status === 'exists' ? <p className="text-xs text-teal">{t('form.newsletterExists')}</p> : null}
                {status === 'err' ? <p className="text-xs text-red-200">{t('form.network')}</p> : null}
              </Form>
            )}
          </Formik>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-4 sm:flex-row sm:justify-between sm:px-6">
          <p className="text-center text-xs text-white/70 sm:text-left">
            © 2026 9G Média. Tous droits réservés. Siège : 24, Yongo, Birmanie, Kasavubu, Kinshasa – RDC
          </p>
          <p className="text-xs text-white/70">
            <a href={SITE.mokili} target="_blank" rel="noopener noreferrer" className="font-semibold text-teal underline-offset-4 hover:underline">
              {t('brand.poweredBy')}
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
