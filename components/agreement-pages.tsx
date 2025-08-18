"use client"

import { ArrowLeft, Shield, Users, CreditCard, AlertTriangle } from "lucide-react"

interface AgreementPageProps {
  onBack: () => void
}

export function UserAgreementPage({ onBack }: AgreementPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <button onClick={onBack} className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">用户协议</h1>
        <div className="w-10" />
      </div>

      {/* 内容 */}
      <div className="p-6 text-slate-300 space-y-6 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">星梦解析用户协议</h2>
          <p className="text-slate-400">生效日期：2024年1月1日</p>
        </div>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-blue-400" />
            1. 服务说明
          </h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              星梦解析是一款专注于梦境分析、助眠服务和心理健康的移动应用。我们通过AI技术、专业助眠师服务和社区互动，为用户提供个性化的梦境解析和助眠体验。
            </p>
            <p>
              <strong className="text-white">主要功能包括：</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>AI智能梦境解析和心理分析</li>
              <li>专业助眠师一对一服务</li>
              <li>助眠音频和冥想内容</li>
              <li>梦境记录和社区分享</li>
              <li>情绪追踪和心理健康评估</li>
            </ul>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">2. 用户权利与义务</h3>
          <div className="space-y-4 text-sm leading-relaxed">
            <div>
              <h4 className="font-medium text-white mb-2">用户权利：</h4>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>享受平台提供的各项服务</li>
                <li>保护个人隐私和数据安全</li>
                <li>对服务质量进行评价和反馈</li>
                <li>随时删除个人账户和数据</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-white mb-2">用户义务：</h4>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>提供真实、准确的个人信息</li>
                <li>遵守社区规范，不发布违法违规内容</li>
                <li>尊重其他用户和助眠师</li>
                <li>按时支付相关服务费用</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-green-400" />
            3. 付费服务条款
          </h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">服务定价：</strong>
              所有付费服务价格以应用内显示为准，包括但不限于AI解梦（30星币/次）、梦境还原（50星币/次）、助眠师服务（按时长计费）。
            </p>
            <p>
              <strong className="text-white">支付方式：</strong>
              支持微信支付、支付宝、银行卡等多种支付方式。充值的星币不可提现，仅用于平台内消费。
            </p>
            <p>
              <strong className="text-white">退款政策：</strong>
              未使用的充值余额可在7天内申请退款，已消费的服务费用原则上不予退还，特殊情况可联系客服处理。
            </p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">4. 内容规范</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>用户在使用平台时，禁止发布以下内容：</p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>违反法律法规的内容</li>
              <li>涉及政治敏感话题</li>
              <li>包含暴力、色情、恐怖元素</li>
              <li>侵犯他人隐私或知识产权</li>
              <li>虚假、误导性信息</li>
              <li>恶意营销或垃圾信息</li>
            </ul>
            <p className="text-yellow-400">
              <AlertTriangle className="w-4 h-4 inline mr-1" />
              违反规范的用户将面临内容删除、账户限制或封禁等处罚。
            </p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">5. 免责声明</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">服务性质：</strong>
              星梦解析提供的梦境解析和心理分析仅供参考，不能替代专业医疗诊断和治疗。如有严重心理问题，请及时就医。
            </p>
            <p>
              <strong className="text-white">技术限制：</strong>
              AI解析结果基于算法分析，可能存在误差。助眠师服务质量因人而异，平台会尽力保障服务质量但不承担绝对责任。
            </p>
            <p>
              <strong className="text-white">不可抗力：</strong>
              因网络故障、系统维护、自然灾害等不可抗力因素导致的服务中断，平台不承担责任。
            </p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">6. 协议变更</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              平台有权根据业务发展需要修改本协议。重大变更将通过应用内通知、邮件等方式告知用户。继续使用服务即视为同意修改后的协议。
            </p>
            <p className="text-slate-400">如对协议有任何疑问，请联系客服：support@stardream.com</p>
          </div>
        </section>

        <div className="text-center pt-8 border-t border-slate-700">
          <p className="text-slate-400 text-sm">感谢您选择星梦解析，祝您拥有美好的梦境体验！</p>
        </div>
      </div>
    </div>
  )
}

export function PrivacyPolicyPage({ onBack }: AgreementPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-purple-900">
      {/* 头部 */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <button onClick={onBack} className="p-2 bg-slate-800/50 rounded-full hover:bg-slate-700/50 transition-colors">
          <ArrowLeft className="w-6 h-6 text-white" />
        </button>
        <h1 className="text-lg font-semibold text-white">隐私政策</h1>
        <div className="w-10" />
      </div>

      {/* 内容 */}
      <div className="p-6 text-slate-300 space-y-6 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">星梦解析隐私政策</h2>
          <p className="text-slate-400">最后更新：2024年1月1日</p>
        </div>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">1. 信息收集</h3>
          <div className="space-y-4 text-sm leading-relaxed">
            <div>
              <h4 className="font-medium text-white mb-2">我们收集的信息类型：</h4>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>
                  <strong>账户信息：</strong>手机号、昵称、头像等基本资料
                </li>
                <li>
                  <strong>梦境数据：</strong>您记录的梦境内容、解析结果、情绪标签
                </li>
                <li>
                  <strong>使用数据：</strong>应用使用时长、功能偏好、交互行为
                </li>
                <li>
                  <strong>设备信息：</strong>设备型号、操作系统、网络状态
                </li>
                <li>
                  <strong>位置信息：</strong>仅在您授权时收集，用于推荐本地助眠师
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-white mb-2">信息收集方式：</h4>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>您主动提供的信息（注册、记录梦境等）</li>
                <li>自动收集的技术信息（日志、统计数据）</li>
                <li>第三方平台授权信息（微信、QQ登录）</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">2. 信息使用</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">我们使用您的信息用于：</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>提供个性化的梦境解析和建议</li>
              <li>匹配合适的助眠师和服务内容</li>
              <li>改进AI算法和服务质量</li>
              <li>发送重要通知和服务更新</li>
              <li>防范欺诈和保障账户安全</li>
              <li>遵守法律法规要求</li>
            </ul>
            <p className="text-green-400 bg-green-500/10 p-3 rounded-lg">
              <Shield className="w-4 h-4 inline mr-1" />
              我们承诺不会将您的个人信息用于营销推广或出售给第三方。
            </p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">3. 信息共享</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">我们在以下情况下可能共享您的信息：</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>
                <strong>获得明确同意：</strong>在获得您明确同意的情况下
              </li>
              <li>
                <strong>服务提供：</strong>与助眠师分享必要信息以提供服务
              </li>
              <li>
                <strong>法律要求：</strong>应政府部门、法院要求提供
              </li>
              <li>
                <strong>安全保护：</strong>为保护用户和平台安全
              </li>
              <li>
                <strong>业务转让：</strong>在公司合并、收购时可能转移数据
              </li>
            </ul>
            <p className="text-yellow-400">
              <AlertTriangle className="w-4 h-4 inline mr-1" />
              除上述情况外，我们不会与任何第三方共享您的个人信息。
            </p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">4. 数据安全</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">我们采取的安全措施：</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>数据传输采用SSL/TLS加密</li>
              <li>敏感信息存储加密处理</li>
              <li>定期安全审计和漏洞扫描</li>
              <li>员工数据访问权限严格控制</li>
              <li>建立数据泄露应急响应机制</li>
            </ul>
            <p>
              尽管我们采取了合理的安全措施，但请理解没有任何系统是100%安全的。我们建议您妥善保管账户密码，不要在公共设备上登录。
            </p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">5. 您的权利</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              <strong className="text-white">您对个人信息享有以下权利：</strong>
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>
                <strong>访问权：</strong>查看我们收集的您的个人信息
              </li>
              <li>
                <strong>更正权：</strong>修改不准确或不完整的信息
              </li>
              <li>
                <strong>删除权：</strong>要求删除您的个人信息
              </li>
              <li>
                <strong>限制权：</strong>限制我们处理您的信息
              </li>
              <li>
                <strong>携带权：</strong>获取您的数据副本
              </li>
              <li>
                <strong>撤回权：</strong>撤回之前给予的同意
              </li>
            </ul>
            <p className="text-blue-400">如需行使上述权利，请通过应用内设置或联系客服：privacy@stardream.com</p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">6. 儿童隐私</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>我们非常重视儿童隐私保护。本服务面向18岁以上用户，我们不会故意收集18岁以下儿童的个人信息。</p>
            <p>如果您发现我们无意中收集了儿童信息，请立即联系我们，我们将尽快删除相关信息。</p>
          </div>
        </section>

        <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
          <h3 className="text-xl font-semibold text-white mb-4">7. 政策更新</h3>
          <div className="space-y-3 text-sm leading-relaxed">
            <p>
              我们可能会不时更新本隐私政策。重大变更将通过应用内通知、邮件等方式告知您。请定期查看本政策以了解最新信息。
            </p>
            <p className="text-slate-400">
              如有任何疑问或建议，请联系我们：
              <br />
              邮箱：privacy@stardream.com
              <br />
              地址：北京市朝阳区星梦科技有限公司
            </p>
          </div>
        </section>

        <div className="text-center pt-8 border-t border-slate-700">
          <p className="text-slate-400 text-sm">您的隐私对我们至关重要，感谢您的信任！</p>
        </div>
      </div>
    </div>
  )
}
