import { useTranslation } from "react-i18next";
import { useRTL } from "../hooks/useRTL";
import PageLayout from "../components/Layout/PageLayout";

export default function TermsOfService() {
  const { t } = useTranslation();
  const isRTL = useRTL();

  return (
    <PageLayout>
      <div
        className={`py-12 px-6 md:px-12 lg:px-20 ${isRTL ? "rtl" : "ltr"}`}
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {t("termsOfService.title")}
          </h1>
          <p className="text-gray-600 mb-8">
            {t("termsOfService.lastUpdated")}
          </p>

          <div className="space-y-6 text-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.acceptanceOfTerms")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.acceptanceOfTermsText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.descriptionOfService")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.descriptionOfServiceText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.automatedInstagramDM")}</li>
              <li>{t("termsOfService.messageTemplateManagement")}</li>
              <li>{t("termsOfService.instagramAccountIntegration")}</li>
              <li>{t("termsOfService.customerServiceAutomation")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.userAccounts")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.accountCreation")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.accountCreationText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.accurateInformation")}</li>
              <li>{t("termsOfService.maintainPasswordSecurity")}</li>
              <li>{t("termsOfService.ageRequirement")}</li>
              <li>{t("termsOfService.legalCapacity")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.accountResponsibilities")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.accountResponsibilitiesText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.allActivities")}</li>
              <li>{t("termsOfService.maintainConfidentiality")}</li>
              <li>{t("termsOfService.notifyUnauthorized")}</li>
              <li>{t("termsOfService.ensureAccurate")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.instagramIntegration")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.instagramAPICompliance")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.instagramAPIComplianceText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.complyInstagramTerms")}</li>
              <li>{t("termsOfService.responsibleForContent")}</li>
              <li>{t("termsOfService.useInstagramAPI")}</li>
              <li>{t("termsOfService.instagramMayRevoke")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.instagramAccountRequirements")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.instagramAccountRequirementsText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.businessOrCreatorAccount")}</li>
              <li>{t("termsOfService.complyInstagramTermsAccount")}</li>
              <li>{t("termsOfService.notSuspended")}</li>
              <li>{t("termsOfService.appropriatePermissions")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.acceptableUse")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.permittedUses")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.permittedUsesText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.automateLegitimate")}</li>
              <li>{t("termsOfService.manageBusinessCommunications")}</li>
              <li>{t("termsOfService.provideHelpfulInformation")}</li>
              <li>{t("termsOfService.streamlineOperations")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.prohibitedUses")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.prohibitedUsesText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.sendSpam")}</li>
              <li>{t("termsOfService.violateInstagramTerms")}</li>
              <li>{t("termsOfService.harassment")}</li>
              <li>{t("termsOfService.impersonate")}</li>
              <li>{t("termsOfService.distributeMalware")}</li>
              <li>{t("termsOfService.unauthorizedAccess")}</li>
              <li>{t("termsOfService.automatedAccounts")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.contentIntellectualProperty")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.yourContent")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.yourContentText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.processTransmit")}</li>
              <li>{t("termsOfService.storeContent")}</li>
              <li>{t("termsOfService.displayContent")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.ourContent")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.ourContentText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.privacyDataProtection")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.privacyDataProtectionText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.serviceAvailability")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.uptimeMaintenance")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.uptimeMaintenanceText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.scheduledMaintenance")}</li>
              <li>{t("termsOfService.updateSystems")}</li>
              <li>{t("termsOfService.addressTechnicalIssues")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.serviceModifications")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.serviceModificationsText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.paymentTerms")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.subscriptionFees")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.subscriptionFeesText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.billedInAdvance")}</li>
              <li>{t("termsOfService.nonRefundable")}</li>
              <li>{t("termsOfService.changePricing")}</li>
              <li>{t("termsOfService.cancelSubscription")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.freeTrial")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.freeTrialText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.termination")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.terminationByYou")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.terminationByYouText")}
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.terminationByUs")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.terminationByUsText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.violateTerms")}</li>
              <li>{t("termsOfService.fraudulentActivities")}</li>
              <li>{t("termsOfService.failToPay")}</li>
              <li>{t("termsOfService.poseRisk")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.disclaimersLimitations")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.serviceDisclaimers")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.serviceDisclaimersText")}
            </p>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("termsOfService.limitationOfLiability")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.limitationOfLiabilityText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.indemnification")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.indemnificationText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.governingLaw")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.governingLawText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.disputeResolution")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.disputeResolutionText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.changesToTerms")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.changesToTermsText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.severability")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.severabilityText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.contactInformation")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.contactInformationText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("termsOfService.contactEmail")}</li>
              <li>{t("termsOfService.contactWebsite")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("termsOfService.entireAgreement")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("termsOfService.entireAgreementText")}
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
