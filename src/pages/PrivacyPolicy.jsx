import { useTranslation } from "react-i18next";
import { useRTL } from "../hooks/useRTL";
import PageLayout from "../components/Layout/PageLayout";

export default function PrivacyPolicy() {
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
            {t("privacyPolicy.title")}
          </h1>
          <p className="text-gray-600 mb-8">{t("privacyPolicy.lastUpdated")}</p>

          <div className="space-y-6 text-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.introduction")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.introductionText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.informationWeCollect")}
            </h2>
            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("privacyPolicy.personalInformation")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.personalInformationText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.accountInformation")}</li>
              <li>{t("privacyPolicy.profileInformation")}</li>
              <li>{t("privacyPolicy.instagramAccountInformation")}</li>
              <li>{t("privacyPolicy.communicationPreferences")}</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mt-6 mb-3">
              {t("privacyPolicy.automaticallyCollectedInformation")}
            </h3>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.automaticallyCollectedInformationText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.usageData")}</li>
              <li>{t("privacyPolicy.deviceInformation")}</li>
              <li>{t("privacyPolicy.cookies")}</li>
              <li>{t("privacyPolicy.logFiles")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.howWeUseYourInformation")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.howWeUseYourInformationText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.provideServices")}</li>
              <li>{t("privacyPolicy.processInstagram")}</li>
              <li>{t("privacyPolicy.communicate")}</li>
              <li>{t("privacyPolicy.improveServices")}</li>
              <li>{t("privacyPolicy.ensureSecurity")}</li>
              <li>{t("privacyPolicy.complyLegal")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.instagramData")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.instagramDataText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.accessPermissions")}</li>
              <li>{t("privacyPolicy.noPasswordStorage")}</li>
              <li>{t("privacyPolicy.instagramAPI")}</li>
              <li>{t("privacyPolicy.revokeAccess")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.informationSharing")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.informationSharingText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.withConsent")}</li>
              <li>{t("privacyPolicy.legalRequirements")}</li>
              <li>{t("privacyPolicy.protectRights")}</li>
              <li>{t("privacyPolicy.serviceProviders")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.dataSecurity")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.dataSecurityText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.encryption")}</li>
              <li>{t("privacyPolicy.securityAudits")}</li>
              <li>{t("privacyPolicy.accessControls")}</li>
              <li>{t("privacyPolicy.secureInfrastructure")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.dataRetention")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.dataRetentionText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.provideServicesRetention")}</li>
              <li>{t("privacyPolicy.complyLegalRetention")}</li>
              <li>{t("privacyPolicy.resolveDisputes")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.yourRights")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.yourRightsText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.accessInformation")}</li>
              <li>{t("privacyPolicy.correctInformation")}</li>
              <li>{t("privacyPolicy.deleteAccount")}</li>
              <li>{t("privacyPolicy.exportData")}</li>
              <li>{t("privacyPolicy.optOut")}</li>
              <li>{t("privacyPolicy.withdrawConsent")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.cookiesTracking")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.cookiesTrackingText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.rememberPreferences")}</li>
              <li>{t("privacyPolicy.analyzeUsage")}</li>
              <li>{t("privacyPolicy.improveServicesCookies")}</li>
              <li>{t("privacyPolicy.personalizedContent")}</li>
            </ul>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.cookieControl")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.thirdPartyServices")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.thirdPartyServicesText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.internationalDataTransfers")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.internationalDataTransfersText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.childrenPrivacy")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.childrenPrivacyText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.changesToPolicy")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.changesToPolicyText")}
            </p>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.contactUs")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.contactUsText")}
            </p>
            <ul className="list-disc list-inside mb-4 space-y-2 ml-4">
              <li>{t("privacyPolicy.email")}</li>
              <li>{t("privacyPolicy.website")}</li>
            </ul>

            <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
              {t("privacyPolicy.compliance")}
            </h2>
            <p className="mb-4 leading-relaxed">
              {t("privacyPolicy.complianceText")}
            </p>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
