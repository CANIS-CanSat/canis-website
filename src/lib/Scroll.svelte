<div class="scroll">
  <span /><span /><span />
</div>

<style lang="stylus">
  .scroll span
    position: absolute
    top: 0
    left: 50%
    width: 24px
    height: 24px
    margin-left: -12px
    border-left: 1px solid #fff
    border-bottom: 1px solid #fff
    -webkit-transform: rotate(-45deg)
    transform: rotate(-45deg)
    -webkit-animation: arrow 2s infinite
    animation: arrow 2s infinite
    opacity: 0
    box-sizing: border-box

  .scroll span:nth-of-type(1)
    -webkit-animation-delay: 0s
    animation-delay: 0s

  .scroll span:nth-of-type(2)
    top: 16px
    -webkit-animation-delay: .15s
    animation-delay: .15s

  .scroll span:nth-of-type(3)
    top: 32px
    -webkit-animation-delay: .3s
    animation-delay: .3s

  @-webkit-keyframes arrow
    0% 
      opacity: 0
    50% 
      opacity: 1
    100% 
      opacity: 0

  @keyframes arrow
    0%
      opacity: 0
    50%
      opacity: 1
    100%
      opacity: 0
</style>
