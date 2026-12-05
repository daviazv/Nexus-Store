import { siteConfig } from '@/config/site';

export const metadata = {
  title: 'Política de Privacidade',
  description: 'Política de privacidade e proteção de dados',
};

export default function PrivacyPage() {
  return (
    <div className="reference-page">
      <div className="shell reference-inner" style={{maxWidth:900}}>
        <div className="store-panel privacy-panel">
          <h1 className="text-4xl font-bold text-white mb-2">
            Política de Privacidade
          </h1>

          <div className="space-y-8 text-gray-300">
            <section>
              <h2 className="text-2xl font-bold text-white mb-4">1. Informações que Coletamos</h2>
              <p className="mb-4">
                Ao usar o {siteConfig.name}, podemos coletar as seguintes informações:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Nome completo e email</li>
                <li>Informações de pagamento (processadas de forma segura)</li>
                <li>Histórico de compras e preferências</li>
                <li>Endereço IP e dados de navegação</li>
                <li>Informações fornecidas voluntariamente em formulários</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">2. Como Usamos suas Informações</h2>
              <p className="mb-4">
                Utilizamos suas informações para:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Processar e gerenciar seus pedidos</li>
                <li>Enviar confirmações e atualizações sobre compras</li>
                <li>Melhorar nossos serviços e experiência do usuário</li>
                <li>Comunicar promoções e novidades (com seu consentimento)</li>
                <li>Prevenir fraudes e garantir segurança</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">3. Proteção de Dados</h2>
              <p>
                Levamos a segurança dos seus dados muito a sério. Implementamos medidas de segurança 
                técnicas e organizacionais para proteger suas informações contra acesso não autorizado, 
                alteração, divulgação ou destruição.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">4. Compartilhamento de Dados</h2>
              <p className="mb-4">
                Não vendemos, alugamos ou compartilhamos suas informações pessoais com terceiros, 
                exceto quando:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Necessário para processar pagamentos</li>
                <li>Exigido por lei ou ordem judicial</li>
                <li>Necessário para proteger nossos direitos legais</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">5. Cookies</h2>
              <p>
                Utilizamos cookies para melhorar sua experiência de navegação, lembrar suas preferências 
                e analisar o tráfego do site. Você pode configurar seu navegador para recusar cookies, 
                mas isso pode afetar algumas funcionalidades do site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">6. Seus Direitos</h2>
              <p className="mb-4">
                De acordo com a LGPD (Lei Geral de Proteção de Dados), você tem direito a:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Acessar seus dados pessoais</li>
                <li>Corrigir dados incompletos ou desatualizados</li>
                <li>Solicitar a exclusão de seus dados</li>
                <li>Revogar o consentimento a qualquer momento</li>
                <li>Portabilidade dos dados</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">7. Alterações nesta Política</h2>
              <p>
                Podemos atualizar esta política de privacidade periodicamente. Recomendamos que você 
                revise esta página regularmente para se manter informado sobre como protegemos suas 
                informações.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-4">8. Contato</h2>
              <p>
                Se você tiver dúvidas sobre esta política de privacidade ou sobre como tratamos seus 
                dados, entre em contato conosco através dos canais disponíveis em nosso site.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
