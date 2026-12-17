"""Implement against YOUR approved Douyin merchant and authoritative economy.
This is deliberately disabled. There is no client-trusted payment fallback.
"""
class Adapter:
 authoritative_economy_ready=False
 def create_order(self,user_id,order_id,sku):
  """Return {method:'requestGamePayment' or 'openAwemeCustomerService',params:{...}}.
  SKU/price from server catalog; obtain platform order/signatures server-side.
  """
  raise NotImplementedError('商户支付未配置')
 def verify_callback(self,raw_body,headers):
  """Authenticate official signature, app/merchant, paid status, amount, currency.
  Return {orderId,priceFen,transactionId} only after all checks pass.
  """
  raise NotImplementedError('未实现官方验签，禁止发货')
 def query_order(self,order_id):
  """Query official server. Return the same authenticated event or None."""
  raise NotImplementedError
 def callback_ack(self):
  """Return the official platform's required acknowledgement body."""
  raise NotImplementedError
 def validate_progress_change(self,user_id,previous,proposed):
  """Validate earned currency, spending, inventory and refund ledger transactions.
  Must reject client-minted balances. Replace local spending with API transactions.
  """
  raise NotImplementedError('权威经济账本未接通，禁止开通真实充值')
